import { Injectable,Inject,NotFoundException,ForbiddenException,BadRequestException } from '@nestjs/common';
import type { EntityManager } from 'typeorm';
import { ContactPolicyService } from './contact-policy.service.js';
import { ContactCursorService } from './contact-cursor.service.js';
import { ContactDomainError } from './contact-domain.error.js';
import { publicProfile } from './contact.types.js';
import type { ContactUser,ContactContext,RequestRow } from './contact.types.js';
import type { SessionActor } from '../auth/session.service.js';
const visible=`u.status='active' AND u.username IS NOT NULL AND EXISTS(SELECT 1 FROM user_settings s WHERE s.user_id=u.id)
  AND NOT EXISTS(SELECT 1 FROM blocks b WHERE (b.blocker_id=$1 AND b.blocked_id=u.id) OR (b.blocker_id=u.id AND b.blocked_id=$1))`;
const projection=`u.id,u.username,u.username_normalized,u.display_name,u.bio,(u.avatar_object_key IS NOT NULL) AS avatar_available`;
@Injectable()
export class ContactService {
  constructor(@Inject(ContactPolicyService) private readonly policy:ContactPolicyService,@Inject(ContactCursorService) private readonly cursors:ContactCursorService) {}
  private async page(manager:EntityManager,actor:SessionActor,scope:string,limit:number,cursor:string|undefined,condition:string,extra:unknown[]) {
    const key=await this.cursors.decode(cursor,actor.userId,scope);if(key && key.name===undefined)throw new BadRequestException();
    const rows=await manager.query(`SELECT ${projection} FROM users u WHERE ${visible} AND ${condition}
      AND ($2::text IS NULL OR (u.username_normalized COLLATE "C",u.id)>($2::text COLLATE "C",$3::uuid))
      ORDER BY u.username_normalized COLLATE "C",u.id LIMIT $4`,[actor.userId,key?.name??null,key?.id??null,limit+1,...extra]);
    const selected=rows.slice(0,limit);const last=selected.at(-1);
    return {items:selected.map(publicProfile),hasMore:rows.length>limit,nextCursor:rows.length>limit ? await this.cursors.encode(actor.userId,scope,{id:last.id,name:last.username_normalized}) : null};
  }
  async search(actor:SessionActor,q:string,limit:number,cursor?:string) {
    return this.policy.withActor(actor,async manager=>{
      const [normalized]=await manager.query('SELECT normalize(casefold(normalize(btrim($1::text),NFC) COLLATE pg_unicode_fast),NFC) AS q',[q]);
      return this.page(manager,actor,'search:'+normalized.q,limit,cursor,'starts_with(u.username_normalized,$5)',[normalized.q]);
    });
  }
  async profile(actor:SessionActor,id:string) {
    return this.policy.withActor(actor,async manager=>{
      const [user]=await manager.query(`SELECT ${projection} FROM users u WHERE u.id=$2 AND ${visible}`,[actor.userId,id]);
      if(!user)throw new NotFoundException();return publicProfile(user);
    });
  }
  async connections(actor:SessionActor,id:string,direction:'followers'|'following',limit:number,cursor?:string) {
    return this.policy.withActor(actor,async manager=>{
      const [owner]=await manager.query(`SELECT u.id FROM users u WHERE u.id=$2 AND ${visible}`,[actor.userId,id]);
      if(!owner)throw new NotFoundException();
      const condition=direction==='followers'?'u.id IN(SELECT follower_id FROM follows WHERE followed_id=$5::uuid)':'u.id IN(SELECT followed_id FROM follows WHERE follower_id=$5::uuid)';
      return this.page(manager,actor,direction+':'+id,limit,cursor,condition,[id]);
    });
  }
  async follow(actor:SessionActor,id:string,following:boolean) {
    return this.policy.withPair(actor,id,async ctx=>{
      if(following) {
        this.policy.requireVisible(ctx);
        const inserted=await ctx.manager.query('INSERT INTO follows(follower_id,followed_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING follower_id',[actor.userId,id]);
        if(inserted.length) {
          await this.policy.refresh(ctx);
          if(ctx.mutual && ctx.conversationId) await ctx.manager.query("UPDATE contact_requests SET state=CASE WHEN state='declined' THEN 'pending' ELSE state END,text_used=0,version=version+1,updated_at=now() WHERE conversation_id=$1",[ctx.conversationId]);
        }
      } else await ctx.manager.query('DELETE FROM follows WHERE follower_id=$1 AND followed_id=$2',[actor.userId,id]);
      return {userId:id,following};
    },following);
  }
  async block(actor:SessionActor,id:string,blocked:boolean) {
    return this.policy.withPair(actor,id,async ctx=>{
      if(blocked) {
        const inserted=await ctx.manager.query('INSERT INTO blocks(blocker_id,blocked_id) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING blocker_id',[actor.userId,id]);
        if(inserted.length) {
          await ctx.manager.query('DELETE FROM follows WHERE (follower_id=$1 AND followed_id=$2) OR (follower_id=$2 AND followed_id=$1)',[actor.userId,id]);
          if(ctx.conversationId)await ctx.manager.query("UPDATE contact_requests SET state=CASE WHEN state='accepted' THEN 'pending' ELSE state END,version=version+1,updated_at=now() WHERE conversation_id=$1",[ctx.conversationId]);
        }
      } else await ctx.manager.query('DELETE FROM blocks WHERE blocker_id=$1 AND blocked_id=$2',[actor.userId,id]);
      return {userId:id,blocked};
    },blocked);
  }
  async blocks(actor:SessionActor,limit:number,cursor?:string) {
    return this.policy.withActor(actor,async manager=>{
      const key=await this.cursors.decode(cursor,actor.userId,'blocks');
      const rows=await manager.query('SELECT blocked_id FROM blocks WHERE blocker_id=$1 AND ($2::uuid IS NULL OR blocked_id>$2::uuid) ORDER BY blocked_id LIMIT $3',[actor.userId,key?.id??null,limit+1]);
      const selected=rows.slice(0,limit);
      return {items:selected.map((r:{blocked_id:string})=>({userId:r.blocked_id,profile:null})),hasMore:rows.length>limit,
        nextCursor:rows.length>limit?await this.cursors.encode(actor.userId,'blocks',{id:selected.at(-1).blocked_id}):null};
    });
  }
  private summary(ctx:ContactContext,row:RequestRow,peer:ContactUser) {
    return {id:row.id,conversationId:row.conversation_id,peer:publicProfile(peer),direction:row.requester_id===ctx.actor.userId?'outgoing':'incoming',
      state:row.state,requestVersion:row.version,pendingTextUsed:row.text_used,pendingTextLimit:row.text_limit,permissions:this.policy.permissions(ctx),createdAt:row.created_at.toISOString(),updatedAt:row.updated_at.toISOString()};
  }
  async open(actor:SessionActor,id:string) {return this.policy.withPair(actor,id,async ctx=>this.summary(ctx,await this.policy.openRequest(ctx),ctx.peer!));}
  async requests(actor:SessionActor,state:'pending'|'declined',limit:number,cursor?:string) {
    return this.policy.withActor(actor,async manager=>{
      const scope='requests:'+state;const key=await this.cursors.decode(cursor,actor.userId,scope);
      const rows=await manager.query(`SELECT r.* FROM contact_requests r JOIN users u ON u.id=r.requester_id WHERE r.recipient_id=$1 AND r.state=$2 AND ${visible}
        AND ($3::uuid IS NULL OR r.id>$3::uuid) AND NOT EXISTS(SELECT 1 FROM contact_requests g WHERE g.conversation_id=r.conversation_id AND g.state='accepted')
        AND NOT(EXISTS(SELECT 1 FROM follows WHERE follower_id=$1 AND followed_id=u.id) AND EXISTS(SELECT 1 FROM follows WHERE follower_id=u.id AND followed_id=$1))
        ORDER BY r.id LIMIT $4`,[actor.userId,state,key?.id??null,limit+1]);
      const selected:RequestRow[]=rows.slice(0,limit);const items=[];
      for(const row of selected) {
        const [peer]=await manager.query(`SELECT ${projection} FROM users u WHERE u.id=$2 AND ${visible}`,[actor.userId,row.requester_id]);if(!peer)continue;
        const ctx:ContactContext={manager,actor,peerId:row.requester_id,peer,blocked:false,mutual:false,requests:[]};
        await this.policy.refresh(ctx);if(!ctx.blocked)items.push(this.summary(ctx,row,peer));
      }
      return {items,hasMore:rows.length>limit,nextCursor:rows.length>limit?await this.cursors.encode(actor.userId,scope,{id:selected.at(-1)!.id}):null};
    });
  }
  async decide(actor:SessionActor,conversationId:string,decision:'accepted'|'declined',expectedVersion:string) {
    const peerId=await this.policy.withActor(actor,async manager=>{
      const [conversation]=await manager.query('SELECT user_low,user_high FROM conversations WHERE id=$1 AND (user_low=$2 OR user_high=$2)',[conversationId,actor.userId]);
      if(!conversation)throw new NotFoundException();return conversation.user_low===actor.userId?conversation.user_high as string:conversation.user_low as string;
    });
    return this.policy.withPair(actor,peerId,async ctx=>{
      this.policy.requireVisible(ctx);const row=ctx.requests.find(r=>r.conversation_id===conversationId && r.recipient_id===actor.userId);
      if(!row)throw new ForbiddenException();if(row.state==='accepted' && decision==='declined')throw new ContactDomainError('INVALID_STATE',409);
      if(row.version!==expectedVersion && !(row.state===decision && BigInt(row.version)===BigInt(expectedVersion)+1n))throw new ContactDomainError('REQUEST_VERSION_CONFLICT',409);
      if(row.state!==decision) {
        if(row.version==='9223372036854775807')throw new ContactDomainError('REQUEST_VERSION_CONFLICT',409);
        await ctx.manager.query('UPDATE contact_requests SET state=$1,version=version+1,updated_at=now() WHERE id=$2',[decision,row.id]);
        if(decision==='accepted')await ctx.manager.query('UPDATE contact_requests SET text_used=0 WHERE conversation_id=$1',[conversationId]);
      }
      await this.policy.refresh(ctx);return this.summary(ctx,ctx.requests.find(r=>r.id===row.id)!,ctx.peer!);
    });
  }
}
