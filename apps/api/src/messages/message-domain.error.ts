import { HttpException } from '@nestjs/common';
export class MessageDomainError extends HttpException {
  constructor(readonly code:'CLIENT_MESSAGE_CONFLICT'|'RATE_LIMITED',status:number){super(code,status);}
}
