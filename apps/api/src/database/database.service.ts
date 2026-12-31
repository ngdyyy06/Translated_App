import { Inject, Injectable } from '@nestjs/common';
import type { OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { APP_CONFIG } from '../config/environment.js';
import type { AppConfig } from '../config/environment.js';
import { databaseOptions } from './options.js';
import { probeDatabase } from './probe.js';

@Injectable()
export class DatabaseService implements OnApplicationBootstrap, OnModuleDestroy {
  readonly source: DataSource;
  private connection: Promise<DataSource> | undefined;

  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {
    this.source = new DataSource(databaseOptions(config));
  }

  private async connect(): Promise<DataSource> {
    if (this.source.isInitialized) return this.source;
    if (!this.connection) {
      this.connection = this.source.initialize().finally(() => { this.connection = undefined; });
    }
    return this.connection;
  }

  async assertReady(): Promise<void> {
    await probeDatabase(await this.connect());
  }

  async onApplicationBootstrap(): Promise<void> {
    if (this.config.nodeEnv === 'production') await this.assertReady();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.connection) await this.connection.catch(() => undefined);
    if (this.source.isInitialized) await this.source.destroy();
  }
}
