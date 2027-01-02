import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SignJWT,jwtVerify } from 'jose';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';
import { uuid } from '../auth/session.service.js';
interface CursorKey { id:string; name?:string }
@Injectable()
export class ContactCursorService {
  constructor(@Inject(APP_CONFIG) private readonly config:AppConfig) {}
  async decode(cursor:string|undefined,actorId:string,scope:string):Promise<CursorKey|undefined> {
    if(!cursor) return undefined;
    if(cursor.length>8192) throw new BadRequestException();
    try {
      const {payload}=await jwtVerify(cursor,Buffer.from(this.config.auth.sessionSecret,'hex'),{algorithms:['HS256'],typ:'contact-cursor+jwt',issuer:'translated-app',audience:'contact-pagination',requiredClaims:['sub','exp','iat']});
      if(payload.sub!==actorId || payload.scope!==scope || typeof payload.id!=='string' || payload.id.length!==36 || !uuid.test(payload.id) || (payload.name!==undefined && (typeof payload.name!=='string' || Buffer.byteLength(payload.name)>512))) throw new Error();
      return {id:payload.id,name:payload.name as string|undefined};
    } catch {throw new BadRequestException();}
  }
  async encode(actorId:string,scope:string,key:CursorKey) {
    return new SignJWT({...key,scope}).setProtectedHeader({alg:'HS256',typ:'contact-cursor+jwt'}).setSubject(actorId).setIssuer('translated-app')
      .setAudience('contact-pagination').setIssuedAt().setExpirationTime('15m').sign(Buffer.from(this.config.auth.sessionSecret,'hex'));
  }
}
