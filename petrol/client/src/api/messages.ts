import api from '.';
import { EventType } from '../types/event-type';
import { Message } from '../types/message';

export type MessagesResponse = {
  messages: Message[];
  totalPages: number;
}

export interface MessagesService {
  createChat(userId: number, text: string): Promise<void>;
  getMessages(
    chatId: number,
    page: number,
  ): Promise<MessagesResponse>;
  sendMessage(chatId: number, message: string): Promise<void>;
  sendTypingActivity(chatId: number): Promise<void>;
}

export const messagesService: MessagesService = {
  async createChat(userId: number, text: string): Promise<void> {
    const res = await api.post('/chats', {
      userId: userId,
      initialMessage: text
    });
    return res.data;
  },

  async getMessages(chatId: number, page: number) {
    const res = await api.get<MessagesResponse>(`/chats/${chatId}/messages?page=${page}`);
    return res.data;
  },

  async sendMessage(chatId: number, message: string) {
    const res = await api.post(`/chats/${chatId}/messages`, {
      text: message,
    });
    return res.data;
  },

  async sendTypingActivity(chatId: number): Promise<void> {
    const res = await api.post(`/chats/${chatId}/activities`, {
      type: EventType.TYPING,
    });
    return res.data;
  },
};
