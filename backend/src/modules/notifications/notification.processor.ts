import { Processor, Process } from '@nestjs/bull';
import { Job } from 'bull';
import { NotificationsService } from './notifications.service';

@Processor('notifications')
export class NotificationProcessor {
  constructor(private notificationsService: NotificationsService) {}

  @Process('push')
  async handlePushNotification(job: Job) {
    const { notificationId, userId } = job.data;
    const notification = await this.notificationsService.findOne(notificationId);
    
    if (notification) {
      await this.notificationsService.sendPushNotification(
        userId,
        notification.title,
        notification.message,
        notification.data,
      );
    }
  }
}

