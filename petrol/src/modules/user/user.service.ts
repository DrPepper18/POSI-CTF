import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { RedisRepository } from 'src/common/redis/redis.repository';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    private redisRepository: RedisRepository,
    private jwtService: JwtService,
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) {}

  async getAll(page: number) {
    const offset = page * 100;
    const users = await this.usersRepository.find({
      take: 100,
      skip: offset,
      order: {
        createdAt: 'DESC',
      },
    });
    return await Promise.all(
      users.map(async (user) => ({
        id: user.id,
        isOnline: await this.redisRepository.exists(
          'session',
          user.id.toString(),
        ),
        email: user.email,
      })),
    );
  }

  async getMe(userId: number) {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (!user) {
      throw new Error('User not found');
    }
    return {
      id: user.id,
      email: user.email,
    };
  }

  async refreshOnline(sessionId: number) {
    const accessToken = this.jwtService.sign(
      {
        userId: sessionId,
      },
      {
        expiresIn: '2d',
      },
    );

    this.redisRepository.setWithExpiry(
      'session',
      sessionId.toString(),
      accessToken,
      900,
    );

    return {
      id: sessionId,
      token: accessToken,
    };
  }
}
