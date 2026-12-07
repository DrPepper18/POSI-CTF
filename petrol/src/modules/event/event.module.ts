import { Module } from '@nestjs/common';
import { EventGateway } from './event.gateway';
import { AMQPModule } from 'src/common/amqp/amqp.module';

@Module({
  imports: [AMQPModule],
  providers: [EventGateway],
})
export class EventModule {}
