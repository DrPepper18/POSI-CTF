import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Chat } from 'src/entities/chat.entity';
import { ChatController } from './chat.controller';
import { Message } from 'src/entities/message.entity';
import { AMQPModule } from 'src/common/amqp/amqp.module';
import { User } from 'src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Chat, Message]), AMQPModule],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
