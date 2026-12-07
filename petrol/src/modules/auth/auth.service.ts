import { Injectable } from '@nestjs/common';
import { LoginRequest } from './dto/login.dto';
import { ClientException } from 'src/common/exceptions/client.exception';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterRequest } from './dto/register.dto';
import { sha256string } from 'src/common/utils/utils';
import { config } from 'src/config';
import { RedisRepository } from 'src/common/redis/redis.repository';

@Injectable()
export class AuthService {
  constructor(
    private redisRepository: RedisRepository,
    private jwtService: JwtService,
    @InjectRepository(User) private usersRepository: Repository<User>,
  ) {}

  async login(req: LoginRequest) {
    const user = await this.usersRepository.findOneBy({
      email: req.email,
    });
    if (!user) {
      throw new ClientException('invalid email or password');
    }
    if (sha256string(req.password, config.hashSalt) !== user.password) {
      throw new ClientException('invalid email or password');
    }
    const accessToken = this.jwtService.sign(
      {
        userId: user.id,
      },
      {
        expiresIn: '2d',
      },
    );

    this.redisRepository.setWithExpiry(
      'session',
      user.id.toString(),
      accessToken,
      900,
    );

    return {
      id: user.id,
      token: accessToken,
    };
  }

  async register(req: RegisterRequest) {
    if (req.password1 !== req.password2) {
      throw new ClientException('passwords do not match');
    }
    let user = await this.usersRepository.findOneBy({
      email: req.email,
    });
    if (user) {
      throw new ClientException('email already in use');
    }
    user = await this.usersRepository.save({
      email: req.email,
      password: sha256string(req.password1, config.hashSalt),
    });

    return {
      id: user.id,
    };
  }
}
