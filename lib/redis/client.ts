import { Redis } from "@upstash/redis";

interface CacheStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: any, options?: { ex?: number }): Promise<void>;
  del(key: string): Promise<void>;
  incr(key: string): Promise<number>;
}

// In-Memory Fallback Cache for local development without Upstash Redis
class InMemoryCache implements CacheStore {
  private cache = new Map<string, { value: any; expiresAt: number | null }>();

  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    if (!item) return null;
    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.cache.delete(key);
      return null;
    }
    return item.value as T;
  }

  async set(key: string, value: any, options?: { ex?: number }): Promise<void> {
    const expiresAt = options?.ex ? Date.now() + options.ex * 1000 : null;
    this.cache.set(key, { value, expiresAt });
  }

  async del(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async incr(key: string): Promise<number> {
    const current = await this.get<number>(key);
    const newValue = (current || 0) + 1;
    await this.set(key, newValue);
    return newValue;
  }
}

let redisClient: CacheStore;

const hasUpstashConfig =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN) &&
  !process.env.UPSTASH_REDIS_REST_URL?.includes("sample-redis");

if (hasUpstashConfig) {
  try {
    const upstashRedis = Redis.fromEnv();
    redisClient = {
      async get<T>(key: string): Promise<T | null> {
        return (await upstashRedis.get(key)) as T | null;
      },
      async set(key: string, value: any, options?: { ex?: number }): Promise<void> {
        if (options?.ex) {
          await upstashRedis.set(key, value, { ex: options.ex });
        } else {
          await upstashRedis.set(key, value);
        }
      },
      async del(key: string): Promise<void> {
        await upstashRedis.del(key);
      },
      async incr(key: string): Promise<number> {
        return await upstashRedis.incr(key);
      },
    };
  } catch (error) {
    console.warn("Upstash Redis initialization failed. Falling back to In-Memory Cache.", error);
    redisClient = new InMemoryCache();
  }
} else {
  redisClient = new InMemoryCache();
}

export const redis = redisClient;
