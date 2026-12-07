import { Body, Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageRequest } from './dto/send-message.dto';
import { MESSAGES_PER_PAGE } from 'src/common/constants/index.constants';
import { ProcessActivityRequest, validate } from './dto/process-activity.dto';
import { CreateChatRequest } from './dto/create-chat.dto';

@Controller('chats')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post()
  async createChat(
    @Req() req: Request,
    @Body() createChatRequest: CreateChatRequest,
  ) {
    const userId = req['userId'];
    return await this.chatService.createChat(userId, createChatRequest);
  }

  @Get()
  async getAllChats(@Req() req: Request, @Query('page') page: number = 0) {
    const userId = req['userId'];
    return await this.chatService.getAllChats(userId, page);
  }

  @Get(':chatId')
  async getChat(@Req() req: Request, @Param('chatId') chatId: number) {
    const userId = req['userId'];
    return await this.chatService.getChat(userId, chatId);
  }

  @Get(':chatId/messages')
  async getChatMessages(
    @Req() req: Request,
    @Param('chatId') chatId: number,
    @Query('page') page: number = 0,
    @Query('limit') limit: number = MESSAGES_PER_PAGE,
  ) {
    const userId = req['userId'];
    return await this.chatService.getChatMessages(userId, chatId, page, limit);
  }

  @Post(':chatId/messages')
  async sendMessage(
    @Req() req: Request,
    @Param('chatId') chatId: number,
    @Body() sendMessageRequest: SendMessageRequest,
  ) {
    const userId = req['userId'];
    return await this.chatService.sendMessage(
      userId,
      chatId,
      sendMessageRequest,
    );
  }

  @Post(':chatId/activities')
  async processActivity(
    @Req() req: Request,
    @Param('chatId') chatId: number,
    @Body() processActivityRequest: ProcessActivityRequest,
  ) {
    validate(processActivityRequest);
    const userId = req['userId'];
    return await this.chatService.processActivity(
      userId,
      chatId,
      processActivityRequest,
    );
  }
}
