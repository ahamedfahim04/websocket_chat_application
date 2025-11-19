import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { SetUsernameDto } from './dto/set-username.dto';
import { SendMessageDto } from './dto/send-message.dto';
import { ChatMessage } from './interface/chat-message.interface';
import { RabbitMQService } from 'src/infrastructure/rabbitmq/rabbitmq.service';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway {

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly rabbit: RabbitMQService
  ) {}

  // ----------------- ON CONNECT -----------------
  async handleConnection(client: Socket) {
  console.log('Client connected:', client.id);

  this.chatService.addUser(client.id);

  const users = this.chatService.getAllUsers();

  // 1. Send users only to the new client
  client.emit('users', users);

  // 2. Send updated user list to all OTHER clients
  client.broadcast.emit('users', users);

  // 3. Send in-memory history (safe)
  client.emit('messages', this.chatService.getAllMessages());

  // 4. Replay stored RabbitMQ messages after connection (non-blocking)
  setTimeout(async () => {
    let msg = await this.rabbit.getOne();
    while (msg) {
      client.emit('message', msg);
      msg = await this.rabbit.getOne();
    }
  }, 0);
}


  // ------------- ON DISCONNECT ------------------
  handleDisconnect(client: Socket) {
    this.chatService.removeUser(client.id);
    this.server.emit('users', this.chatService.getAllUsers());
  }

  // ----------------- SET USERNAME -----------------
  @SubscribeMessage('setUsername')
  handleSetUsername(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SetUsernameDto,
  ) {
    this.chatService.setUsername(client.id, data.username);
    this.server.emit('users', this.chatService.getAllUsers());
  }

  // ----------------- SEND MESSAGE -----------------
  @SubscribeMessage('message')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: SendMessageDto,
  ) {
    const user = this.chatService.getUser(client.id);

    const message: ChatMessage = {
      from: client.id,
      username: user?.username || 'Anonymous',
      text: data.text,
    };

    // Save to memory
    this.chatService.addMessage(message);

    // Save to RabbitMQ queue
    await this.rabbit.sendToQueue(message);

    // Send to all except the sender
    client.broadcast.emit('message', message);
  }
}
