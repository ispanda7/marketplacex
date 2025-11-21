import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage } from './entities/chat-message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private chatMessagesRepository: Repository<ChatMessage>,
  ) {}

  async create(senderId: string, receiverId: string, message: string) {
    const chatMessage = this.chatMessagesRepository.create({
      senderId,
      receiverId,
      message,
    });
    return this.chatMessagesRepository.save(chatMessage);
  }

  async getConversation(userId1: string, userId2: string) {
    return this.chatMessagesRepository.find({
      where: [
        { senderId: userId1, receiverId: userId2 },
        { senderId: userId2, receiverId: userId1 },
      ],
      relations: ['sender', 'receiver'],
      order: { createdAt: 'ASC' },
    });
  }

  async markAsRead(messageId: string, userId: string) {
    const message = await this.chatMessagesRepository.findOne({
      where: { id: messageId, receiverId: userId },
    });
    if (message && !message.isRead) {
      message.isRead = true;
      message.readAt = new Date();
      await this.chatMessagesRepository.save(message);
    }
    return message;
  }
}

