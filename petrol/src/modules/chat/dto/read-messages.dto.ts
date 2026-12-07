import { ArrayNotEmpty } from 'class-validator';

export class ReadMessagesRequest {
  @ArrayNotEmpty()
  messageIds: number[];
}
