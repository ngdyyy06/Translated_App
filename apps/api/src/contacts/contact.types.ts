import type { EntityManager } from 'typeorm';
import type { SessionActor } from '../auth/session.service.js';
export interface ContactUser { id:string; username:string|null; display_name:string|null; bio:string|null; avatar_available:boolean; status:string; ready:boolean }
export interface RequestRow { id:string; conversation_id:string; requester_id:string; recipient_id:string; state:'pending'|'accepted'|'declined'; version:string; text_used:number; text_limit:number; created_at:Date; updated_at:Date }
export interface ContactContext { manager:EntityManager; actor:SessionActor; peerId:string; peer?:ContactUser; blocked:boolean; mutual:boolean; conversationId?:string; requests:RequestRow[] }
export const publicProfile=(user:ContactUser)=>({id:user.id,username:user.username!,displayName:user.display_name,bio:user.bio,avatarAvailable:user.avatar_available});
