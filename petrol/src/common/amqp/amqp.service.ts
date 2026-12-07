import { Injectable } from '@nestjs/common';
import * as amqplib from 'amqplib';

@Injectable()
export class AMQPService {
  private connection: amqplib.Connection;

  constructor() {
    this.initializeConnection();
  }

  async initializeConnection() {
    this.connection = await amqplib.connect({
      protocol: 'amqp',
      hostname: 'petrol-rabbitmq',
      port: 5672,
      username: 'user',
      password: 'pass',
    });
    const channel = await this.connection.createChannel();
    await channel.assertExchange('events', 'topic');
    await channel.close();
  }

  async createChannel(): Promise<amqplib.Channel> {
    const channel = await this.connection.createChannel();
    return channel;
  }

  async publishMessageToExchange(
    exchange: string,
    routingKey: string,
    content: any,
  ) {
    const buf = Buffer.from(JSON.stringify(content));
    const channel = await this.connection.createChannel();
    channel.publish(exchange, routingKey, buf);
    await channel.close();
  }

  async publishMessagesToExchange(
    exchange: string,
    routingKeys: string[],
    content: any,
  ) {
    const buf = Buffer.from(JSON.stringify(content));

    const channel = await this.connection.createChannel();
    for (const routingKey of routingKeys) {
      channel.publish(exchange, routingKey, buf);
    }
    await channel.close();
  }
}
