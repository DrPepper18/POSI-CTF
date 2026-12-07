import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './user.controller';
import { UsersService } from './user.service';
import { User } from 'src/entities/user.entity';
import { Module } from '@nestjs/common';
import { RedisModule } from 'src/common/redis/redis.module';
import { JwtConfigModule } from 'src/common/jwt/jwt.module';

@Module({
  imports: [RedisModule, TypeOrmModule.forFeature([User]), JwtConfigModule],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UserModule {}
