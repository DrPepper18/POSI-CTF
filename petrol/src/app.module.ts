import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { AuthMiddleware } from './common/middlewares/auth.middleware';
import { ChatModule } from './modules/chat/chat.module';
import { EventModule } from './modules/event/event.module';
import { UserModule } from './modules/user/user.module';
import { JwtConfigModule } from './common/jwt/jwt.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'petrol-db',
      port: 5432,
      username: 'postgres',
      password: 'pass',
      database: 'petrol_db',
      entities: [__dirname + '/entities/*.entity.{ts,js}'],
      synchronize: true,
    }),
    AuthModule,
    ChatModule,
    EventModule,
    UserModule,
    JwtConfigModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .exclude({ path: 'auth/(.*)', method: RequestMethod.ALL })
      .forRoutes('*');
  }
}
