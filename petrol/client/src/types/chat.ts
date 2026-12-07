import { Message } from './message';
import { User } from './user';

export interface Chat {
  id: number;
  updatedAt: string;
  users: User[];
  lastMessage: Message;
}
