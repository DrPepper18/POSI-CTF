import { Controller, Get, Post, Query, Req } from '@nestjs/common';
import { UsersService } from './user.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  async getAllUsers(@Query('page') page: number = 0) {
    return await this.usersService.getAll(page);
  }

  @Get('me')
  async getMe(@Req() req: Request) {
    const userId = req['userId'];
    const user = await this.usersService.getMe(userId);
    return user;
  }

  @Post('refresh')
  async refreshOnline(@Req() req: Request) {
    return await this.usersService.refreshOnline(req['userId']);
  }
}
