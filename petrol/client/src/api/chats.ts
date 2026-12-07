import api from ".";
import { Chat } from "../types/chat";

export type ChatsResponse = {
  chats: Chat[];
  totalPages: number;
}

export interface ChatsService {
  getChats(): Promise<ChatsResponse>;
  getChat(id: number): Promise<Chat>;
}

export const chatsService: ChatsService = {
  async getChats(): Promise<ChatsResponse> {
    const res = await api.get<ChatsResponse>("/chats");
    return res.data;
  },

  async getChat(id: number) {
    const res = await api.get<Chat>(`/chats/${id}`);
    return res.data;
  },
}
