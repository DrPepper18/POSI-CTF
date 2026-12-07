import { IsEmail } from 'class-validator';

export class RegisterRequest {
  @IsEmail(
    {},
    {
      message: 'Email address is invalid. Please try again',
    },
  )
  email: string;
  password1: string;
  password2: string;
}
