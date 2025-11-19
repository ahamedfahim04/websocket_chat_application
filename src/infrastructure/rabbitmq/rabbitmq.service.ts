import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Connection, Channel, connect } from 'amqplib';
import { ChatMessage } from 'src/chat/interface/chat-message.interface';

@Injectable()
export class RabbitMQService implements OnModuleInit {
  private connection: Connection;
  public channel: Channel;
  private readonly QUEUE = 'chat_messages';
  private readonly logger = new Logger(RabbitMQService.name);

  async onModuleInit() {
    await this.connect();
  }

  private async connect() {
    try {
      this.connection = await connect('amqp://localhost');
      this.channel = await this.connection.createChannel();

      await this.channel.assertQueue(this.QUEUE, { durable: true });

      this.logger.log(`RabbitMQ connected (Queue: ${this.QUEUE})`);

    } catch (err) {
      this.logger.error('RabbitMQ connection failed. Retrying...', err);
      setTimeout(() => this.connect(), 3000);
    }
  }

  // Insert message into queue
  async sendToQueue(message: ChatMessage): Promise<void> {
    await this.channel.sendToQueue(
      this.QUEUE,
      Buffer.from(JSON.stringify(message)),
      { persistent: true }
    );
  }

  // Get only one message (no loop here)
  async getOne(): Promise<ChatMessage | null> {
    const msg = await this.channel.get(this.QUEUE, { noAck: false });

    if (!msg) return null;

    const data: ChatMessage = JSON.parse(msg.content.toString());

    // Mark the message as processed
    this.channel.ack(msg);

    return data;
  }
}
