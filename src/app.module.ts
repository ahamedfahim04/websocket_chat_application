import { Module } from '@nestjs/common';
import { ChatModule } from './chat/chat.module';
import { RabbitMQModule } from './infrastructure/rabbitmq/rabbitmq.module';

@Module({
  imports: [ChatModule, RabbitMQModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
