import { Inject, UseGuards, Injectable } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { WebSocketGateway, SubscribeMessage, ConnectedSocket, WsException } from '@nestjs/websockets';
import type { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import type { OnModuleDestroy } from '@nestjs/common';
import type { Namespace, Socket } from 'socket.io';
import { SessionService } from './session.service.js';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';

@Injectable()
export class SocketSessionGuard implements CanActivate {
  constructor(@Inject(SessionService) private readonly sessions: SessionService) {}
  async canActivate(context: ExecutionContext) {
    const socket = context.switchToWs().getClient<Socket>();
    try { socket.data.actor = await this.sessions.authenticate(socket.handshake.auth.accessToken); return true; }
    catch { socket.disconnect(true); throw new WsException('Authentication required'); }
  }
}

@WebSocketGateway({ namespace: '/chat', maxHttpBufferSize: 16384, serveClient: false })
export class SessionGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect, OnModuleDestroy {
  private readonly sockets = new Map<Socket, ReturnType<typeof setInterval>>();
  private readonly revoked = (id: string) => {
    for (const socket of this.sockets.keys()) if (socket.data.actor?.sessionId === id) socket.disconnect(true);
  };
  constructor(@Inject(SessionService) private readonly sessions: SessionService,
    @Inject(APP_CONFIG) private readonly config: AppConfig) {}

  afterInit(server: Namespace) {
    this.sessions.revocations.on('revoked', this.revoked);
    server.use((socket, next) => {
      const origin = socket.handshake.headers.origin;
      if ((origin && !this.config.corsOrigins.includes(origin)) || socket.handshake.query.accessToken || socket.handshake.query.token) {
        next(new Error('Authentication required')); return;
      }
      this.sessions.authenticate(socket.handshake.auth.accessToken).then(actor => { socket.data.actor = actor; next(); }, () => next(new Error('Authentication required')));
    });
  }

  handleConnection(socket: Socket) {
    // No client-selected rooms or business events. Also recheck packets before future handlers.
    socket.use((_packet, next) => {
      this.sessions.authenticate(socket.handshake.auth.accessToken).then(actor => { socket.data.actor = actor; next(); }, () => { socket.disconnect(true); next(new Error('Authentication required')); });
    });
    let checking = false;
    const timer = setInterval(async () => {
      if (checking) return;
      checking = true;
      try { await this.sessions.authenticate(socket.handshake.auth.accessToken); }
      catch { socket.disconnect(true); }
      finally { checking = false; }
    }, 1000);
    timer.unref();
    this.sockets.set(socket, timer);
  }

  handleDisconnect(socket: Socket) { clearInterval(this.sockets.get(socket)); this.sockets.delete(socket); }

  @SubscribeMessage('session.check')
  @UseGuards(SocketSessionGuard)
  check(@ConnectedSocket() socket: Socket) {
    return { userId: socket.data.actor.userId, sessionId: socket.data.actor.sessionId };
  }

  onModuleDestroy() {
    this.sessions.revocations.off('revoked', this.revoked);
    for (const [socket, timer] of this.sockets) { clearInterval(timer); socket.disconnect(true); }
    this.sockets.clear();
  }
}
