// Raw database rows remain internal; only this allowlist reaches clients.
export interface MessageRow {
  id:string;conversation_id:string;sender_id:string;recipient_id:string;client_message_id:string;
  sequence:string;message_version:string;created_at:Date|string;revoked_at:Date|string|null;
  kind:'text'|'image';original_text:string|null;attachment_id:string|null;
  target_language:'vi'|'en'|'ja'|null;settings_version:string|null;
  translation_status:'pending'|'processing'|'translated'|'not_needed'|'failed'|'quota_exceeded'|null;
  source_language:string|null;translated_text:string|null;translation_updated_at:Date|string|null;
  mime_type:string|null;byte_size:string|null;
}
export const messageSelect=`m.*,t.status AS translation_status,t.source_language,t.translated_text,t.updated_at AS translation_updated_at,a.mime_type,a.byte_size`;
export const messageJoins=`LEFT JOIN message_translations t ON t.message_id=m.id LEFT JOIN attachments a ON a.id=m.attachment_id`;
const timestamp=(value:Date|string)=>new Date(value).toISOString();
export function projectMessage(row:MessageRow,actorId:string) {
  const identity={id:row.id,conversationId:row.conversation_id,senderId:row.sender_id,recipientId:row.recipient_id,
    clientMessageId:row.client_message_id,sequence:String(row.sequence),messageVersion:String(row.message_version),createdAt:timestamp(row.created_at)};
  if(row.revoked_at)return {...identity,state:'revoked',kind:row.kind,revokedAt:timestamp(row.revoked_at),originalText:null,attachment:null,targetLanguage:null,settingsVersion:null,translation:null};
  if(row.kind==='image')return {...identity,state:'active',kind:'image',originalText:null,attachment:{id:row.attachment_id,mimeType:row.mime_type,byteSize:String(row.byte_size)},targetLanguage:null,settingsVersion:null,translation:null};
  return {...identity,state:'active',kind:'text',originalText:row.original_text,attachment:null,targetLanguage:row.target_language,settingsVersion:String(row.settings_version),
    translation:{status:row.translation_status??'pending',sourceLanguage:row.source_language??null,
      translatedText:row.recipient_id===actorId && row.translation_status==='translated' ? row.translated_text:null,
      updatedAt:timestamp(row.translation_updated_at??row.created_at)}};
}
