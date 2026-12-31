import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';

@Controller('health')
export class HealthController {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  @Get()
  health() {
    return { status: 'ok', service: 'translated-app-api' };
  }

  @Get('live')
  live() {
    return { status: 'ok', service: 'translated-app-api' };
  }

  @Get('ready')
  async ready() {
    try {
      await this.database.assertReady();
      return { status: 'ok', checks: { database: 'up' } };
    } catch {
      throw new ServiceUnavailableException();
    }
  }
}
