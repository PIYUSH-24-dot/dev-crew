import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    try {
      await this.$connect();
    } catch (e) {
      console.warn('Prisma client connection skipped. Ensure PostgreSQL is booted.');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
