import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    // Construct DATABASE_URL from individual components if not already set
    if (!process.env.DATABASE_URL) {
      const DB_HOST = process.env.DB_HOST || '127.0.0.1';
      const DB_PORT = process.env.DB_PORT || '3306';
      const DB_USER = process.env.DB_USER || 'root';
      const DB_PASSWORD = process.env.DB_PASSWORD || 'root';
      const DB_NAME = process.env.DB_NAME || 'kinote';

      process.env.DATABASE_URL = `mysql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;
    }

    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
