import api from ".";
import { AuthResponse } from "./auth";

export type UserResponse = {
  id: number;
  isOnline: boolean;
  email: string;
};

export interface UsersService {
  getUsers(page: number): Promise<UserResponse[]>;
  refreshOnline(): Promise<AuthResponse>;
  getMe(): Promise<{
    id: number;
    email: string;
  }>
}

export const usersService: UsersService = {
  async getUsers(page: number) {
    const res = await api.get<UserResponse[]>(`/users?page=${page}`);
    return res.data;
  },

  async refreshOnline(): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>("/users/refresh");
    return res.data;
  },

  async getMe(): Promise<{
    id: number;
    email: string;

  }> {
    const res = await api.get<UserResponse>("/users/me");
    return res.data;
  }
}
