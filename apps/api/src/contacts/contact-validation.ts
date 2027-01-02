import { BadRequestException } from '@nestjs/common';
export function pagination(query:Record<string,unknown>,extra:readonly string[]=[]) {
  if(Object.keys(query).some(k=>!['cursor','limit',...extra].includes(k))) throw new BadRequestException();
  const limit=query.limit??'20';
  if(typeof limit!=='string' || !/^[0-9]+$/.test(limit) || Number(limit)<1 || Number(limit)>100) throw new BadRequestException();
  if(query.cursor!==undefined && (typeof query.cursor!=='string' || !query.cursor || query.cursor.length>8192)) throw new BadRequestException();
  return {limit:Number(limit),cursor:query.cursor as string|undefined};
}
export function searchQuery(value:unknown):string {
  if(typeof value!=='string' || !value.trim() || Buffer.byteLength(value)>512) throw new BadRequestException();
  for(const c of value){const p=c.codePointAt(0)!;if(p===0 || (p>=0xd800 && p<=0xdfff))throw new BadRequestException();}
  return value;
}
export function requestVersion(value:unknown):string {
  if(typeof value!=='string' || !/^[1-9][0-9]{0,18}$/.test(value) || BigInt(value)>9223372036854775807n)throw new BadRequestException();
  return value;
}
