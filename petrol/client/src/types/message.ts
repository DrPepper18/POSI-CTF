import { User } from './user';

export interface Message {
  id: number;
  from: User;
  createdAt: string;
  text: string;
}
