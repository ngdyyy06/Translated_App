import { Injectable,Inject,NotFoundException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { DatabaseService } from '../database/database.service.js';
import type { SessionActor } from '../auth/session.service.js';
import { ContactPolicyService } from '../contacts/contact-policy.service.js';
import { ContactCursorService } from '../contacts/contact-cursor.service.js';
import type { ContactContext } from '../contacts/contact.types.js';
import { MessageDomainError } from './message-domain.error.js';
import type { TextInput } from './message-validation.js';
import { messageSelect,messageJoins,projectMessage } from './message-projection.js';
import type { MessageRow } from './message-projection.js';

@Injectable()
export class MessageService {
  constructor(@Inject(DatabaseService) private readonly database:DatabaseService,
    @Inject(ContactPolicyService) private readonly policy:ContactPolicyService,
    @Inject(ContactCursorService) private readonly cursors:ContactCursorService){}
  private async peer(actor:SessionActor,id:string) {
    await this.database.assertReady();
    const [row]=await this.database.source.query(`SELECT CASE WHEN user_low=$2 THEN user_high ELSE user_low END AS peer
      FROM conversations WHERE id=$1 AND (user_low=$2 OR user_high=$2)`,[id,actor.userId]);
    if(!row)throw new NotFoundException();return row.peer as string;
  }
  private async pair<T>(actor:SessionActor,id:string,work:(ctx:ContactContext)=>Promise<T>) {
    return this.policy.withPair(actor,await this.peer(actor,id),async ctx=>{
      if(ctx.conversationId!==id)throw new NotFoundException();return work(ctx);
    },false);
  }
  private async findMessage(manager:EntityManager,actor:SessionActor,conversationId:string,messageId:string) {
    const [row]=await manager.query(`SELECT ${messageSelect} FROM messages m ${messageJoins}
      WHERE m.id=$1 AND m.conversation_id=$2`,[messageId,conversationId]);
    if(!row)throw new NotFoundException();return projectMessage(row,actor.userId);
  }
  async send(actor:SessionActor,id:string,input:TextInput) {
    // withPair resolves after commit, so no acknowledgement can precede persistence.
    return this.pair(actor,id,async ctx=>{
      const manager=ctx.manager;
      await manager.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',['message-send:'+actor.userId]);
      await this.policy.assertSession(manager,actor);
      const [old]=await manager.query('SELECT id,conversation_id,kind,original_text FROM messages WHERE sender_id=$1 AND client_message_id=$2',[actor.userId,input.clientMessageId]);
      if(old){
        if(old.conversation_id!==id || old.kind!==input.kind || old.original_text!==input.originalText)throw new MessageDomainError('CLIENT_MESSAGE_CONFLICT',409);
        return {created:false,message:await this.findMessage(manager,actor,id,old.id)};
      }
      const [usage]=await manager.query("SELECT count(*)::int AS n FROM messages WHERE sender_id=$1 AND accepted_at>clock_timestamp()-interval '60 seconds'",[actor.userId]);
      if(usage.n>=30)throw new MessageDomainError('RATE_LIMITED',429);
      // Same row as settings update; permission/session checks happen again after waiting.
      await manager.query('SELECT user_id FROM user_settings WHERE user_id=$1 FOR SHARE',[ctx.peerId]);
      const grant=await this.policy.authorizeMessage(ctx,'text');
      const [message]=await manager.query(`INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,original_text,contact_mode,contact_request_id,contact_request_version)
        VALUES($1,$2,$3,$4,'text',$5,$6,$7,$8) RETURNING id,sequence,target_language,settings_version,message_version`,
        [id,actor.userId,ctx.peerId,input.clientMessageId,input.originalText,grant.mode,grant.requestId,grant.requestVersion]);
      await manager.query('INSERT INTO message_translations(message_id,recipient_id,target_language,settings_version) VALUES($1,$2,$3,$4)',[message.id,ctx.peerId,message.target_language,message.settings_version]);
      await manager.query('INSERT INTO translation_jobs(message_id) VALUES($1)',[message.id]);
      await manager.query(`INSERT INTO outbox_events(event_type,conversation_id,message_id,payload) VALUES('message.created',$1,$2,$3::jsonb)`,[id,message.id,JSON.stringify({messageId:message.id,messageVersion:message.message_version,senderId:actor.userId,contactMode:grant.mode,requestId:grant.requestId,requestVersion:grant.requestVersion})]);
      await this.policy.assertSession(manager,actor);
      return {created:true,message:await this.findMessage(manager,actor,id,message.id)};
    });
  }
  async create(actor:SessionActor,peerId:string) {
    return this.policy.withPair(actor,peerId,async ctx=>{
      this.policy.requireVisible(ctx);const created=!ctx.conversationId;
      if(created){const [row]=await ctx.manager.query('INSERT INTO conversations(user_low,user_high) VALUES(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid)) RETURNING id',[actor.userId,peerId]);ctx.conversationId=row.id;}
      return {created,conversation:await this.summary(ctx.manager,actor,ctx.conversationId!)};
    });
  }
  async get(actor:SessionActor,id:string){return this.pair(actor,id,ctx=>this.summary(ctx.manager,actor,id));}
  async single(actor:SessionActor,id:string,messageId:string){return this.pair(actor,id,ctx=>this.findMessage(ctx.manager,actor,id,messageId));}
  async history(actor:SessionActor,id:string,limit:number,before?:string){
    return this.pair(actor,id,async ctx=>{
      const rows:MessageRow[]=await ctx.manager.query(`SELECT ${messageSelect} FROM messages m ${messageJoins}
        WHERE m.conversation_id=$1 AND ($2::bigint IS NULL OR m.sequence<$2) ORDER BY m.sequence DESC LIMIT $3`,[id,before??null,limit+1]);
      const hasMore=rows.length>limit;const page=rows.slice(0,limit);
      return {items:page.map(row=>projectMessage(row,actor.userId)),hasMore,nextBeforeSequence:hasMore?String(page.at(-1)!.sequence):null};
    });
  }
  async list(actor:SessionActor,limit:number,cursor?:string){
    const key=await this.cursors.decode(cursor,actor.userId,'conversations');
    return this.policy.withActor(actor,async manager=>{
      const rows=await manager.query('SELECT id FROM conversations WHERE (user_low=$1 OR user_high=$1) AND ($2::uuid IS NULL OR id<$2) ORDER BY id DESC LIMIT $3',[actor.userId,key?.id??null,limit+1]);
      const hasMore=rows.length>limit;const page=rows.slice(0,limit);
      const items=[];for(const row of page)items.push(await this.summary(manager,actor,row.id));
      return {items,hasMore,nextCursor:hasMore?await this.cursors.encode(actor.userId,'conversations',{id:page.at(-1).id}):null};
    });
  }
  private async summary(manager:EntityManager,actor:SessionActor,id:string) {
    // Profile visibility and contact facts share a SQL snapshot.
    const [r]=await manager.query(`SELECT c.id,c.last_sequence,u.id AS peer_id,u.username,u.display_name,u.bio,u.status,
      (u.avatar_object_key IS NOT NULL) AS avatar_available,
      EXISTS(SELECT 1 FROM user_settings WHERE user_id=u.id) AS ready,
      EXISTS(SELECT 1 FROM blocks WHERE (blocker_id=$2 AND blocked_id=u.id) OR (blocker_id=u.id AND blocked_id=$2)) AS blocked,
      (EXISTS(SELECT 1 FROM follows WHERE follower_id=$2 AND followed_id=u.id) AND EXISTS(SELECT 1 FROM follows WHERE follower_id=u.id AND followed_id=$2)) AS mutual,
      EXISTS(SELECT 1 FROM contact_requests WHERE conversation_id=c.id AND state='accepted') AS accepted,
      own.state AS own_state,own.text_used,own.text_limit,
      (SELECT to_jsonb(m)||jsonb_build_object('sequence',m.sequence::text,'message_version',m.message_version::text,
        'settings_version',m.settings_version::text,'translation_status',t.status,'source_language',t.source_language,
        'translated_text',t.translated_text,'translation_updated_at',t.updated_at,'mime_type',a.mime_type,'byte_size',a.byte_size::text)
        FROM messages m ${messageJoins} WHERE m.conversation_id=c.id ORDER BY m.sequence DESC LIMIT 1) AS last_message,
      (SELECT jsonb_agg(jsonb_build_object('user_id',user_id,'received_through_sequence',received_through_sequence::text,
        'read_through_sequence',read_through_sequence::text,'updated_at',updated_at)) FROM message_receipts WHERE conversation_id=c.id) AS receipts,
      (SELECT count(*)::text FROM messages m WHERE m.conversation_id=c.id AND m.recipient_id=$2 AND m.revoked_at IS NULL
        AND m.sequence>coalesce((SELECT read_through_sequence FROM message_receipts WHERE conversation_id=c.id AND user_id=$2),0)) AS unread_count
      FROM conversations c JOIN users u ON u.id=CASE WHEN c.user_low=$2 THEN c.user_high ELSE c.user_low END
      LEFT JOIN contact_requests own ON own.conversation_id=c.id AND own.requester_id=$2
      WHERE c.id=$1 AND (c.user_low=$2 OR c.user_high=$2)`,[id,actor.userId]);
    if(!r)throw new NotFoundException();
    const visible=!r.blocked && r.status==='active' && r.username && r.ready;
    const direct=visible && (r.mutual||r.accepted);
    const canSend=Boolean(visible&&(direct || (r.own_state!=='declined'&&(r.text_used??0)<(r.text_limit??1))));
    const last=r.last_message;
    const receipts:{user_id:string;received_through_sequence:string;read_through_sequence:string;updated_at:string}[]=r.receipts??[];
    const receipt=(userId:string)=>{const x=receipts.find(x=>x.user_id===userId);return x?{conversationId:id,userId,receivedThroughSequence:String(x.received_through_sequence),readThroughSequence:String(x.read_through_sequence),updatedAt:new Date(x.updated_at).toISOString()}:null;};
    return {id,peer:visible?{id:r.peer_id,username:r.username,displayName:r.display_name,bio:r.bio,avatarAvailable:r.avatar_available}:null,
      access:{canReadHistory:true,canSend,canUpload:Boolean(direct),requestState:r.blocked?'blocked':direct?'accepted':r.own_state??'pending'},
      lastSequence:String(r.last_sequence),lastMessage:last?projectMessage(last,actor.userId):null,myReceipt:receipt(actor.userId),peerReceipt:r.blocked?null:receipt(r.peer_id),unreadCount:r.unread_count};
  }
}
