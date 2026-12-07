import { Logger } from '@nestjs/common';
import {
  OnGatewayConnection,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { ConsumeMessage } from 'amqplib';
import { randomUUID } from 'crypto';
import { Server, Socket } from 'socket.io';
import { AMQPService } from 'src/common/amqp/amqp.service';

@WebSocketGateway({
  namespace: 'events',
  cors: {
    origin: '*',
    credentials: true,
  },
  pingTimeout: 0,
})
export class EventGateway implements OnGatewayConnection {
  private readonly logger = new Logger(EventGateway.name);
  @WebSocketServer() server: Server;

  constructor(private amqpService: AMQPService) {}

  async handleConnection(client: Socket) {
    const userId = client.handshake.query.userId;
    this.logger.log(`user ${userId} connected`);
    const routingKey = `user.${userId}.event`;
    const queueName = randomUUID();
    const channel = await this.amqpService.createChannel();
    await channel.assertExchange('events', 'topic', {
      durable: true,
    });
    await channel.assertQueue(queueName, { durable: true });
    await channel.bindQueue(queueName, 'events', routingKey);

    client.on('disconnect', async () => {
      this.logger.log(`user ${userId} disconnected`);
      await channel.unbindQueue(queueName, 'events', routingKey);
      await channel.deleteQueue(queueName);
      channel.close();
    });

    await channel.consume(queueName, (msg: ConsumeMessage | null) => {
      if (!msg) return;
      client.emit('event', msg.content);
    });
  }
}
