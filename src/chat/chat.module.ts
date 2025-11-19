import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatGateway } from './chat.gateway';
import { RabbitMQService } from 'src/infrastructure/rabbitmq/rabbitmq.service';

@Module({
  providers: [ChatService, ChatGateway, RabbitMQService],
  exports: [RabbitMQService]
})
export class ChatModule {}
