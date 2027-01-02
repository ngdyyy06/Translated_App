import { BadRequestException } from '@nestjs/common';
import { bodyFields,challengeId } from '../auth/request-validation.js';
import { requestVersion } from '../contacts/contact-validation.js';
export interface TextInput {clientMessageId:string;kind:'text';originalText:string}
export function textInput(input:unknown):TextInput {
  const body=bodyFields(input,['clientMessageId','kind','originalText']);
  if(body.kind!=='text' || typeof body.originalText!=='string' || !body.originalText.trim())throw new BadRequestException();
  let count=0;
  for(const c of body.originalText){const point=c.codePointAt(0)!;if(point===0 || (point>=0xd800&&point<=0xdfff) || ++count>2000)throw new BadRequestException();}
  return {clientMessageId:challengeId(body.clientMessageId),kind:'text',originalText:body.originalText};
}
export function historyQuery(query:Record<string,unknown>) {
  if(Object.keys(query).some(k=>!['beforeSequence','limit'].includes(k)))throw new BadRequestException();
  const limit=query.limit??'20';
  if(typeof limit!=='string'||!/^[0-9]+$/.test(limit)||Number(limit)<1||Number(limit)>100)throw new BadRequestException();
  return {limit:Number(limit),before:query.beforeSequence===undefined?undefined:requestVersion(query.beforeSequence)};
}
