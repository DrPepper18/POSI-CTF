import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { randomString } from '../utils/utils';

@Module({
  imports: [
    JwtModule.register({
      secret: randomString(64),
      signOptions: { expiresIn: '1h' },
    }),
  ],
  exports: [JwtModule],
})
export class JwtConfigModule {}
