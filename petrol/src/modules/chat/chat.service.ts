import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Chat } from 'src/entities/chat.entity';
import { Repository } from 'typeorm';
import { ClientException } from 'src/common/exceptions/client.exception';
import { Message } from 'src/entities/message.entity';
import { AMQPService } from 'src/common/amqp/amqp.service';
import { EventType } from 'src/common/enums';
import { User } from 'src/entities/user.entity';
import { SendMessageRequest } from './dto/send-message.dto';
import {
  CHATS_PER_PAGE,
  MESSAGES_PER_PAGE,
} from 'src/common/constants/index.constants';
import { ProcessActivityRequest } from './dto/process-activity.dto';
import { CreateChatRequest } from './dto/create-chat.dto';

@Injectable()
export class ChatService {
  constructor(
    private amqpService: AMQPService,
    @InjectRepository(User) private usersRepository: Repository<User>,
    @InjectRepository(Chat) private chatsRepository: Repository<Chat>,
    @InjectRepository(Message) private messagesRepository: Repository<Message>,
  ) {}

  async createChat(userId: number, createChatRequest: CreateChatRequest) {
    const user = await this.usersRepository.findOne({
      where: {
        id: userId,
      },
    });
    const targetUser = await this.usersRepository.findOne({
      where: {
        id: createChatRequest.userId,
      },
    });
    if (!user || !targetUser) {
      throw new ClientException('invalid user id');
    }
    const chat = await this.chatsRepository.save({
      users: [user, targetUser],
    });
    await this.messagesRepository.save({
      chat,
      from: user,
      text: createChatRequest.initialMessage,
    });
    this.amqpService.publishMessageToExchange(
      'events',
      `chat.${chat.id}.event`,
      {
        type: EventType.NEW_MESSAGE,
        content: {
          chatId: chat.id,
          sender: {
            id: user.id,
            email: user.email,
          },
          text: createChatRequest.initialMessage,
        },
      },
    );
    return chat;
  }

  async getAllChats(userId: number, page: number) {
    const offset = page * CHATS_PER_PAGE;
    const [chats, count] = await this.chatsRepository.findAndCount({
      where: [
        {
          users: {
            id: userId,
          },
        },
      ],
      order: {
        updatedAt: 'DESC',
      },
      take: CHATS_PER_PAGE,
      skip: offset,
    });
    for (const chat of chats) {
      const users = (
        await this.chatsRepository.findOne({
          where: {
            id: chat.id,
          },
          relations: ['users'],
        })
      ).users;
      const messages = await this.messagesRepository.find({
        where: {
          chat: {
            id: chat.id,
          },
        },
        take: 1,
        order: {
          createdAt: 'DESC',
        },
        relations: ['from'],
      });
      chat.users = users;
      chat.messages = messages;
    }

    return {
      chats: chats
        .sort(
          (a, b) =>
            new Date(a.updatedAt).getUTCSeconds() -
            new Date(b.updatedAt).getUTCSeconds(),
        )
        .map((chat) => {
          if (chat.users[0].id === userId) {
            chat.users = [chat.users[1], chat.users[0]];
          }
          return {
            id: chat.id,
            users: chat.users.map((user) => {
              return {
                id: user.id,
                email: user.email,
              };
            }),
            lastMessage: chat.messages.map((message) => {
              return {
                id: message.id,
                createdAt: message.createdAt,
                status: message.status,
                from: message.from && {
                  id: message.from.id,
                  email: message.from.email,
                },
                text: message.text,
              };
            })[0],
            updatedAt: chat.updatedAt,
          };
        }),
      totalPages: Math.ceil(count / CHATS_PER_PAGE),
    };
  }

  async getChat(userId: number, chatId: number) {
    const chat = await this.chatsRepository.findOne({
      where: [
        {
          id: chatId,
        },
        {
          users: { id: userId },
          id: chatId,
        },
      ],
    });
    if (!chat) {
      throw new ClientException('chat not found');
    }

    const users = (
      await this.chatsRepository.findOne({
        where: {
          id: chat.id,
        },
        relations: ['users'],
      })
    ).users;
    chat.users = users;

    const [lastMessages, count] = await this.messagesRepository.findAndCount({
      where: {
        chat: {
          id: chatId,
        },
      },
      order: {
        createdAt: 'DESC',
      },
      relations: ['from'],
      take: MESSAGES_PER_PAGE,
    });

    return {
      id: chat.id,
      updatedAt: chat.updatedAt,
      users: chat.users.map((user) => {
        return {
          id: user.id,
          email: user.email,
        };
      }),
      messages: lastMessages.map((message) => {
        return {
          id: message.id,
          createdAt: message.createdAt,
          status: message.status,
          text: message.text,
          from: message.from && {
            id: message.from.id,
            email: message.from.email,
          },
        };
      }),
      totalPages: Math.ceil(count / MESSAGES_PER_PAGE),
    };
  }

  async getChatMessages(
    userId: number,
    chatId: number,
    page: number,
    limit: number,
  ) {
    const offset = page * limit;
    const chat = await this.chatsRepository.findOne({
      where: [
        {
          id: chatId,
        },
        {
          users: { id: userId },
          id: chatId,
        },
      ],
    });

    if (!chat) {
      throw new ClientException('chat not found');
    }

    const [lastMessages, count] = await this.messagesRepository.findAndCount({
      where: {
        chat: {
          id: chatId,
        },
      },
      order: {
        createdAt: 'ASC',
      },
      relations: ['from'],
      take: limit,
      skip: offset,
    });

    return {
      messages: lastMessages.map((message) => {
        return {
          id: message.id,
          createdAt: message.createdAt,
          status: message.status,
          text: message.text,
          from: message.from && {
            id: message.from.id,
            email: message.from.email,
          },
        };
      }),
      totalPages: Math.ceil(count / MESSAGES_PER_PAGE),
    };
  }

  async sendMessage(userId: number, chatId: number, req: SendMessageRequest) {
    const sender = await this.usersRepository.findOneBy({
      id: userId,
    });
    if (!sender) {
      throw new ClientException('user not found');
    }

    const chat = await this.chatsRepository.findOne({
      where: [
        {
          id: chatId,
        },
        {
          id: chatId,
          users: { id: userId },
        },
      ],
    });

    if (!chat) {
      throw new ClientException('chat not found');
    }

    await this.messagesRepository.query(
      `insert into messages ("chatId", "fromId", text) values (${chat.id}, ${sender.id}, '${req.text}') returning id`,
    );

    const routingKeys = chat.users.map((user) => `user.${user.id}.event`);
    this.amqpService.publishMessagesToExchange('events', routingKeys, {
      type: EventType.NEW_MESSAGE,
      content: {
        updatedAt: new Date().toISOString(),
        chatId: chat.id,
        from: {
          id: sender.id,
          email: sender.email,
        },
        text: req.text,
      },
    });
  }

  async processActivity(
    userId: number,
    chatId: number,
    processActivityRequest: ProcessActivityRequest,
  ) {
    const user = await this.usersRepository.findOneBy({
      id: userId,
    });
    if (!user) {
      throw new ClientException('user not found');
    }
    const chat = await this.chatsRepository.findOne({
      where: {
        id: chatId,
      },
      relations: ['users'],
    });
    if (!chat) {
      throw new ClientException('chat not found');
    }

    const routingKeys = chat.users
      .filter((user) => user.id !== userId)
      .map((user) => `user.${user.id}.event`);
    this.amqpService.publishMessagesToExchange('events', routingKeys, {
      type: processActivityRequest.type,
      content: {
        chatId: chat.id,
      },
    });
  }
}
