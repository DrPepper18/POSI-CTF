import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { RedisModule } from 'src/common/redis/redis.module';
import { JwtConfigModule } from 'src/common/jwt/jwt.module';

@Module({
  imports: [RedisModule, JwtConfigModule, TypeOrmModule.forFeature([User])],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
