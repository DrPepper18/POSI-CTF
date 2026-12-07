import { IsEnum } from 'class-validator';
import { EventType } from 'src/common/enums';
import { ClientException } from 'src/common/exceptions/client.exception';

export class ProcessActivityRequest {
  @IsEnum(EventType)
  type: EventType;
  content?: any;
}

export function validate(req: ProcessActivityRequest) {
  if (req.type === EventType.TYPING) return;
  throw new ClientException('invalid event type');
}
