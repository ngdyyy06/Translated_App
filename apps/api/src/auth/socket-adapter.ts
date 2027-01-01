import type { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import type { ServerOptions, Server } from 'socket.io';

export class AuthSocketAdapter extends IoAdapter {
  constructor(app: INestApplicationContext, private readonly origins: readonly string[]) { super(app); }
  override createIOServer(port: number | undefined, options?: Partial<ServerOptions>): Server {
    return super.createIOServer(port, { ...options,
      cors: { origin: [...this.origins], credentials: false },
      allowRequest: (request, callback) => {
        const origin = request.headers.origin;
        callback(null, !origin || this.origins.includes(origin));
      },
    });
  }
}
