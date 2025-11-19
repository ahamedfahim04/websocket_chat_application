import { Injectable } from '@nestjs/common';
import { ChatUser } from './interface/chat-user.interface';
import { ChatMessage } from './interface/chat-message.interface';

@Injectable()
export class ChatService {

  private users: ChatUser[] = [];
  private messages: ChatMessage[] = [];

  addUser(socketId: string) {
    this.users.push({
      socketId,
      username: 'Anonymous',
    });
  }

  removeUser(socketId: string) {
    this.users = this.users.filter(user => user.socketId !== socketId);
  }

  setUsername(socketId: string, username: string) {
    const user = this.users.find(u => u.socketId === socketId);
    if (user) {
      user.username = username;
    }
  }

  getUser(socketId: string) {
    return this.users.find(u => u.socketId === socketId);
  }

  getAllUsers() {
    return this.users;
  }

  addMessage(message: ChatMessage) {
    this.messages.push(message);
  }

  getAllMessages() {
    return this.messages;
  }

}


