import { Chat } from "./chat";

export interface User {
  id: number;
  email: string;
  chats: Chat[];
}
