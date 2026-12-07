import { IsEmail } from 'class-validator';

export class LoginRequest {
  @IsEmail(
    {},
    {
      message: 'Email address is invalid. Please try again',
    },
  )
  email: string;
  password: string;
}
