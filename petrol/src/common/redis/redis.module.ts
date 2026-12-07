import { Module } from '@nestjs/common';

import { RedisRepository } from './redis.repository';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { redisStore } from 'cache-manager-redis-yet';
import { RedisClientOptions } from 'redis';

@Module({
  imports: [
    CacheModule.registerAsync<RedisClientOptions>({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async () => ({
        store: await redisStore({
          socket: {
            host: 'petrol-redis',
            port: 6379,
          },
          password: 'pass',
        }),
      }),
    }),
  ],
  providers: [RedisRepository],
  exports: [RedisRepository],
})
export class RedisModule {}
