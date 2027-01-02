import { Controller,Inject,Get,Post,Put,Delete,Param,Query,Body,Req,UseGuards,UseInterceptors,BadRequestException } from '@nestjs/common';
import { SessionGuard } from '../auth/session.guard.js';
import type { AuthRequest } from '../auth/session.guard.js';
import { AuthResponseInterceptor } from '../auth/auth-response.interceptor.js';
import { bodyFields,challengeId } from '../auth/request-validation.js';
import { pagination,searchQuery,requestVersion } from './contact-validation.js';
import { ContactService } from './contact.service.js';
@Controller('v1')
@UseGuards(SessionGuard)
@UseInterceptors(AuthResponseInterceptor)
export class ContactController {
  constructor(@Inject(ContactService) private readonly contacts:ContactService) {}
  @Get('users')
  search(@Req() req:AuthRequest,@Query() q:Record<string,unknown>){const p=pagination(q,['q']);return this.contacts.search(req.actor,searchQuery(q.q),p.limit,p.cursor);}
  @Get('users/:userId')
  profile(@Req() req:AuthRequest,@Param('userId') id:string){return this.contacts.profile(req.actor,challengeId(id));}
  @Get('users/:userId/followers')
  followers(@Req() req:AuthRequest,@Param('userId') id:string,@Query() q:Record<string,unknown>){const p=pagination(q);return this.contacts.connections(req.actor,challengeId(id),'followers',p.limit,p.cursor);}
  @Get('users/:userId/following')
  following(@Req() req:AuthRequest,@Param('userId') id:string,@Query() q:Record<string,unknown>){const p=pagination(q);return this.contacts.connections(req.actor,challengeId(id),'following',p.limit,p.cursor);}
  @Put('me/following/:userId')
  follow(@Req() req:AuthRequest,@Param('userId') id:string,@Body() input:unknown){bodyFields(input,[]);return this.contacts.follow(req.actor,challengeId(id),true);}
  @Delete('me/following/:userId')
  unfollow(@Req() req:AuthRequest,@Param('userId') id:string){return this.contacts.follow(req.actor,challengeId(id),false);}
  @Put('me/blocks/:userId')
  block(@Req() req:AuthRequest,@Param('userId') id:string,@Body() input:unknown){bodyFields(input,[]);return this.contacts.block(req.actor,challengeId(id),true);}
  @Delete('me/blocks/:userId')
  unblock(@Req() req:AuthRequest,@Param('userId') id:string){return this.contacts.block(req.actor,challengeId(id),false);}
  @Get('me/blocks')
  blocks(@Req() req:AuthRequest,@Query() q:Record<string,unknown>){const p=pagination(q);return this.contacts.blocks(req.actor,p.limit,p.cursor);}
  @Post('me/message-requests')
  open(@Req() req:AuthRequest,@Body() input:unknown){const body=bodyFields(input,['peerUserId']);return this.contacts.open(req.actor,challengeId(body.peerUserId));}
  @Get('me/message-requests')
  requests(@Req() req:AuthRequest,@Query() q:Record<string,unknown>){const p=pagination(q,['state']);const state=q.state??'pending';if(state!=='pending'&&state!=='declined')throw new BadRequestException();return this.contacts.requests(req.actor,state,p.limit,p.cursor);}
  @Put('conversations/:conversationId/request')
  decide(@Req() req:AuthRequest,@Param('conversationId') id:string,@Body() input:unknown){const body=bodyFields(input,['decision','expectedRequestVersion']);if(body.decision!=='accepted'&&body.decision!=='declined')throw new BadRequestException();return this.contacts.decide(req.actor,challengeId(id),body.decision,requestVersion(body.expectedRequestVersion));}
}
