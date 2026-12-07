import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class RedisRepository implements OnModuleDestroy {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  onModuleDestroy(): void {}

  async get(prefix: string, key: string): Promise<string | null> {
    return this.cacheManager.get(`${prefix}:${key}`);
  }

  async set(prefix: string, key: string, value: string): Promise<void> {
    await this.cacheManager.set(`${prefix}:${key}`, value);
  }

  async delete(prefix: string, key: string): Promise<void> {
    await this.cacheManager.del(`${prefix}:${key}`);
  }

  async exists(prefix: string, key: string): Promise<boolean> {
    const res = await this.cacheManager.get(`${prefix}:${key}`);
    return !!res;
  }

  async setWithExpiry(
    prefix: string,
    key: string,
    value: string,
    expiry: number,
  ): Promise<void> {
    await this.cacheManager.set(`${prefix}:${key}`, value, expiry * 1000);
  }
}
