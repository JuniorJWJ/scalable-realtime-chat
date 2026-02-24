import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private redis: Redis;

  constructor() {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }

  async addUserToRoom(roomId: string, userId: string, socketId: string): Promise<void> {
    const key = `room:${roomId}:users`;
    await this.redis.hset(key, userId, socketId);
    // Opcional: definir expiração para limpar entradas órfãs
    await this.redis.expire(key, 3600);
  }

  async removeUserFromRoom(roomId: string, userId: string): Promise<void> {
    const key = `room:${roomId}:users`;
    await this.redis.hdel(key, userId);
  }

  async getRoomUsers(roomId: string): Promise<string[]> {
    const key = `room:${roomId}:users`;
    return this.redis.hkeys(key);
  }

  async getUserSocket(roomId: string, userId: string): Promise<string | null> {
    const key = `room:${roomId}:users`;
    return this.redis.hget(key, userId);
  }

  onModuleDestroy() {
    this.redis.disconnect();
  }
}