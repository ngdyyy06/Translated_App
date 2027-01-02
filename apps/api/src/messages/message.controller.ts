import { Controller,Inject,Get,Post,Param,Query,Body,Req,Res,UseGuards,UseInterceptors } from '@nestjs/common';
import type { ServerResponse } from 'node:http';
import { SessionGuard } from '../auth/session.guard.js';
import type { AuthRequest } from '../auth/session.guard.js';
import { AuthResponseInterceptor } from '../auth/auth-response.interceptor.js';
import { bodyFields,challengeId } from '../auth/request-validation.js';
import { pagination } from '../contacts/contact-validation.js';
import { textInput,historyQuery } from './message-validation.js';
import { MessageService } from './message.service.js';
@Controller('v1/conversations')
@UseGuards(SessionGuard)
@UseInterceptors(AuthResponseInterceptor)
export class MessageController {
  constructor(@Inject(MessageService) private readonly messages:MessageService){}
  @Post()
  async create(@Req() req:AuthRequest,@Body() input:unknown,@Res({passthrough:true}) res:ServerResponse){
    const body=bodyFields(input,['peerUserId']);const result=await this.messages.create(req.actor,challengeId(body.peerUserId));res.statusCode=result.created?201:200;return result.conversation;
  }
  @Get()
  list(@Req() req:AuthRequest,@Query() query:Record<string,unknown>){const p=pagination(query);return this.messages.list(req.actor,p.limit,p.cursor);}
  @Get(':id')
  get(@Req() req:AuthRequest,@Param('id') id:string){return this.messages.get(req.actor,challengeId(id));}
  @Get(':id/messages')
  history(@Req() req:AuthRequest,@Param('id') id:string,@Query() query:Record<string,unknown>){const p=historyQuery(query);return this.messages.history(req.actor,challengeId(id),p.limit,p.before);}
  @Get(':id/messages/:messageId')
  single(@Req() req:AuthRequest,@Param('id') id:string,@Param('messageId') messageId:string){return this.messages.single(req.actor,challengeId(id),challengeId(messageId));}
  @Post(':id/messages')
  async send(@Req() req:AuthRequest,@Param('id') id:string,@Body() input:unknown,@Res({passthrough:true}) res:ServerResponse){const result=await this.messages.send(req.actor,challengeId(id),textInput(input));res.statusCode=result.created?201:200;return result.message;}
}
