import { User } from "./user";

export interface Comment {
    id: number;
    createdAt: number;
    username: User;
    text: string;
}
