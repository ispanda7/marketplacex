import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bull';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bull';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UsersService } from '../users/users.service';
import * as admin from 'firebase-admin';

@Injectable()
export class NotificationsService implements OnModuleInit {
  private firebaseInitialized = false;

  constructor(
    @InjectRepository(Notification)
    private notificationsRepository: Repository<Notification>,
    @InjectQueue('notifications') private notificationsQueue: Queue,
    private usersService: UsersService,
    private configService: ConfigService,
  ) {}

  onModuleInit() {
    // Initialize Firebase Admin (if not already initialized and credentials are provided)
    if (!admin.apps.length) {
      const firebaseServiceAccount = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT');
      const firebaseServiceAccountPath = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT_PATH');
      
      if (firebaseServiceAccount) {
        try {
          // Parse JSON string from environment variable
          const serviceAccount = JSON.parse(firebaseServiceAccount);
          admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
          });
          this.firebaseInitialized = true;
        } catch (error) {
          console.warn('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', error);
        }
      } else if (firebaseServiceAccountPath) {
        // Use service account file path
        try {
          admin.initializeApp({
            credential: admin.credential.cert(firebaseServiceAccountPath),
          });
          this.firebaseInitialized = true;
        } catch (error) {
          console.warn('Failed to load Firebase service account from path:', error);
        }
      } else {
        console.warn('Firebase credentials not provided. Push notifications will be disabled.');
      }
    } else {
      this.firebaseInitialized = true;
    }
  }

  async create(createNotificationDto: CreateNotificationDto) {
    const notification = this.notificationsRepository.create(createNotificationDto);
    const saved = await this.notificationsRepository.save(notification);

    // Queue push notification
    await this.notificationsQueue.add('push', {
      notificationId: saved.id,
      userId: createNotificationDto.userId,
    });

    return saved;
  }

  async findAll(userId: string) {
    return this.notificationsRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findUnread(userId: string) {
    return this.notificationsRepository.find({
      where: { userId, isRead: false },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    return this.notificationsRepository.findOne({
      where: { id },
    });
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.notificationsRepository.findOne({
      where: { id, userId },
    });
    if (notification) {
      notification.isRead = true;
      notification.readAt = new Date();
      await this.notificationsRepository.save(notification);
    }
    return notification;
  }

  async markAllAsRead(userId: string) {
    await this.notificationsRepository.update(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() },
    );
  }

  async sendPushNotification(userId: string, title: string, body: string, data?: any) {
    if (!this.firebaseInitialized) {
      console.warn('Firebase not initialized. Push notification skipped.');
      return;
    }

    const user = await this.usersService.findOne(userId);
    
    if (!user?.pushToken) {
      return;
    }

    const message = {
      notification: { title, body },
      data: data || {},
      token: user.pushToken,
      apns: {
        payload: {
          aps: {
            sound: 'default',
          },
        },
      },
      android: {
        priority: 'high' as const,
        notification: {
          sound: 'default',
        },
      },
    };

    try {
      await admin.messaging().send(message);
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }
}

