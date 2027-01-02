import { Injectable, Inject, UnauthorizedException, NotFoundException, BadRequestException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { DatabaseService } from '../database/database.service.js';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';
import type { SessionActor } from '../auth/session.service.js';
import { uuid } from '../auth/session.service.js';
import { ContactDomainError } from './contact-domain.error.js';
import type { ContactContext, ContactUser, RequestRow } from './contact.types.js';

@Injectable()
export class ContactPolicyService {
  constructor(@Inject(DatabaseService) private readonly database:DatabaseService,@Inject(APP_CONFIG) private readonly config:AppConfig) {}
  private async source() { await this.database.assertReady(); return this.database.source; }
  async assertSession(manager:EntityManager,actor:SessionActor) {
    const [row]=await manager.query('SELECT id FROM user_sessions WHERE id=$1 AND user_id=$2 AND revoked_at IS NULL AND expires_at>clock_timestamp()',[actor.sessionId,actor.userId]);
    if(!row || actor.accessExpiresAt<=Date.now()) throw new UnauthorizedException();
  }
  private async users(manager:EntityManager,ids:string[]):Promise<ContactUser[]> {
    return manager.query(`SELECT u.id,u.username,u.display_name,u.bio,u.status,(u.avatar_object_key IS NOT NULL) AS avatar_available,
      EXISTS(SELECT 1 FROM user_settings s WHERE s.user_id=u.id) AS ready FROM users u WHERE u.id=ANY($1::uuid[]) ORDER BY u.id FOR SHARE OF u`,[ids]);
  }
  private requireActor(user:ContactUser|undefined) {
    if(!user || user.status!=='active') throw new UnauthorizedException();
    if(!user.username || !user.ready) throw new ContactDomainError('ONBOARDING_REQUIRED',403);
  }
  async withActor<T>(actor:SessionActor,work:(manager:EntityManager)=>Promise<T>):Promise<T> {
    return (await this.source()).transaction(async manager=>{
      const [user]=await this.users(manager,[actor.userId]);this.requireActor(user);await this.assertSession(manager,actor);return work(manager);
    });
  }
  async withPair<T>(actor:SessionActor,peerId:string,work:(context:ContactContext)=>Promise<T>,requirePeer=true):Promise<T> {
    if(typeof peerId!=='string' || peerId.length!==36 || !uuid.test(peerId))throw new BadRequestException();
    if(peerId===actor.userId) throw new ContactDomainError('CONTACT_SELF',422);
    return (await this.source()).transaction(async manager=>{
      const pair=[actor.userId,peerId].sort();
      await manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['contact:'+pair.join(':')]);
      const users=await this.users(manager,pair);this.requireActor(users.find(u=>u.id===actor.userId));
      const peer=users.find(u=>u.id===peerId);
      if(requirePeer && (!peer || peer.status!=='active' || !peer.username || !peer.ready)) throw new NotFoundException();
      await this.assertSession(manager,actor);
      const ctx:ContactContext={manager,actor,peerId,peer,blocked:false,mutual:false,requests:[]};await this.refresh(ctx);return work(ctx);
    });
  }
  async refresh(ctx:ContactContext) {
    const [facts]=await ctx.manager.query(`SELECT EXISTS(SELECT 1 FROM blocks WHERE (blocker_id=$1 AND blocked_id=$2) OR (blocker_id=$2 AND blocked_id=$1)) AS blocked,
      (EXISTS(SELECT 1 FROM follows WHERE follower_id=$1 AND followed_id=$2) AND EXISTS(SELECT 1 FROM follows WHERE follower_id=$2 AND followed_id=$1)) AS mutual`,[ctx.actor.userId,ctx.peerId]);
    const [conversation]=await ctx.manager.query('SELECT id FROM conversations WHERE user_low=least($1::uuid,$2::uuid) AND user_high=greatest($1::uuid,$2::uuid)',[ctx.actor.userId,ctx.peerId]);
    ctx.blocked=facts.blocked;ctx.mutual=facts.mutual;ctx.conversationId=conversation?.id;
    ctx.requests=ctx.conversationId ? await ctx.manager.query('SELECT * FROM contact_requests WHERE conversation_id=$1',[ctx.conversationId]) : [];
  }
  requireVisible(ctx:ContactContext) { if(ctx.blocked || !ctx.peer || ctx.peer.status!=='active' || !ctx.peer.username || !ctx.peer.ready) throw new NotFoundException(); }
  permissions(ctx:ContactContext) {
    const own=ctx.requests.find(r=>r.requester_id===ctx.actor.userId);
    const incoming=ctx.requests.find(r=>r.recipient_id===ctx.actor.userId);
    const direct=!ctx.blocked && (ctx.mutual || ctx.requests.some(r=>r.state==='accepted'));
    const remaining=ctx.blocked || own?.state==='declined' ? 0 : (own?.text_limit??this.config.contacts.pendingTextLimit)-(own?.text_used??0);
    return {mode:ctx.blocked || (!direct && own?.state==='declined') ? 'denied' as const : direct ? 'direct' as const : 'request' as const,
      canSendText:direct || (!ctx.blocked && remaining>0),canSendImage:direct,
      canReceiveEvents:!ctx.blocked && (direct || (incoming?.state==='pending' && incoming.text_used>0) || (own?.state==='pending' && own.text_used>0)),pendingTextRemaining:direct ? null : remaining};
  }
  async openRequest(ctx:ContactContext):Promise<RequestRow> {
    this.requireVisible(ctx);await this.assertSession(ctx.manager,ctx.actor);
    let own=ctx.requests.find(r=>r.requester_id===ctx.actor.userId);
    if(own?.state==='declined' && !ctx.mutual) throw new ContactDomainError('REQUEST_NOT_ALLOWED',403);
    if(!ctx.conversationId) {
      const rows=await ctx.manager.query('INSERT INTO conversations(user_low,user_high) VALUES(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid)) ON CONFLICT(user_low,user_high) DO NOTHING RETURNING id',[ctx.actor.userId,ctx.peerId]);
      if(rows[0]) ctx.conversationId=rows[0].id;else await this.refresh(ctx);
    }
    if(!own) {
      [own]=await ctx.manager.query(`INSERT INTO contact_requests(conversation_id,requester_id,recipient_id,state,text_limit) VALUES($1,$2,$3,'pending',$4) RETURNING *`,[ctx.conversationId,ctx.actor.userId,ctx.peerId,this.config.contacts.pendingTextLimit]);
      await this.refresh(ctx);
    }
    return own!;
  }
  // Caller must use withPair, deduplicate message before reserving, and store it in this same transaction.
  async authorizeMessage(ctx:ContactContext,kind:'text'|'image') {
    if(kind!=='text' && kind!=='image')throw new BadRequestException();
    await this.refresh(ctx);this.requireVisible(ctx);await this.assertSession(ctx.manager,ctx.actor);
    if(this.permissions(ctx).mode==='direct') return {mode:'direct' as const,requestId:null,requestVersion:null};
    if(kind!=='text') throw new ContactDomainError('REQUEST_NOT_ALLOWED',403);
    const request=await this.openRequest(ctx);
    const [rows]=await ctx.manager.query("UPDATE contact_requests SET text_used=text_used+1,updated_at=now() WHERE id=$1 AND state='pending' AND text_used<text_limit RETURNING id",[request.id]);
    if(!rows.length) throw new ContactDomainError('PENDING_LIMIT_REACHED',429);
    await this.refresh(ctx);return {mode:'request' as const,requestId:request.id,requestVersion:request.version};
  }
  async authorizeReceive(ctx:ContactContext,sourceUserId:string=ctx.peerId,sourceRequestVersion?:string|null) {
    await this.refresh(ctx);this.requireVisible(ctx);await this.assertSession(ctx.manager,ctx.actor);
    if(sourceUserId!==ctx.actor.userId && sourceUserId!==ctx.peerId)throw new ContactDomainError('REQUEST_NOT_ALLOWED',403);
    if(this.permissions(ctx).mode==='direct')return;
    const source=ctx.requests.find(r=>r.requester_id===sourceUserId);
    if(source?.state!=='pending' || source.text_used===0 || source.version!==sourceRequestVersion) throw new ContactDomainError('REQUEST_NOT_ALLOWED',403);
  }
}
