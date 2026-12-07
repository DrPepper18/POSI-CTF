import api from '.';

export type AuthResponse = {
  id: number;
  token: string;
};

export interface AuthService {
  login(email: string, password: string): Promise<AuthResponse>;
  register(email: string, password1: string, password2: string): Promise<void>;
}

export const authService: AuthService = {
  async login(email, password) {
    const response = await api.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  async register(email, password1, password2) {
    if (password1 !== password2) {
      throw new Error('Passwords do not match');
    }
    await api.post('/auth/register', {
      email,
      password1,
      password2,
    });
  },
};
