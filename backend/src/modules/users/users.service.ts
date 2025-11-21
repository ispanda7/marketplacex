import { Injectable, NotFoundException, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePushTokenDto } from './dto/update-push-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { RedisService } from '../redis/redis.service';
import { EventType, UserActivityEvent } from '../../common/events/event.types';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
    private redisService: RedisService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      relations: ['seller'],
    });
  }

  async findOne(id: string): Promise<User> {
    const cacheKey = `user:${id}`;
    
    // Try cache first
    const cached = await this.redisService.get<User>(cacheKey);
    if (cached) {
      return cached;
    }

    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['seller'],
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Cache for 10 minutes
    await this.redisService.set(cacheKey, user, 600);

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    const cacheKey = `user:email:${email}`;
    
    // Try cache first
    const cached = await this.redisService.get<User>(cacheKey);
    if (cached) {
      return cached;
    }

    const user = await this.usersRepository.findOne({
      where: { email },
      relations: ['seller'],
    });

    if (user) {
      // Cache for 10 minutes
      await this.redisService.set(cacheKey, user, 600);
      // Also cache by ID
      await this.redisService.set(`user:${user.id}`, user, 600);
    }

    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    const updatedUser = await this.usersRepository.save(user);
    
    // Invalidate caches
    await this.redisService.del(`user:${id}`);
    await this.redisService.del(`user:email:${updatedUser.email}`);
    
    // Publish profile updated event via Kafka (async)
    const profileUpdatedEvent: Omit<UserActivityEvent, 'id' | 'timestamp'> = {
      type: EventType.USER_PROFILE_UPDATED,
      userId: id,
      email: updatedUser.email,
    };
    this.kafkaProducerService.publishEvent(profileUpdatedEvent).catch((error) => {
      console.error('Failed to publish profile updated event:', error);
    });
    
    return updatedUser;
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }

  async updatePushToken(
    id: string,
    updatePushTokenDto: UpdatePushTokenDto,
  ): Promise<User> {
    const user = await this.findOne(id);
    user.pushToken = updatePushTokenDto.pushToken;
    user.pushPlatform = updatePushTokenDto.platform;
    return this.usersRepository.save(user);
  }

  async changePassword(id: string, changePasswordDto: ChangePasswordDto): Promise<void> {
    const user = await this.findOne(id);
    
    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      user.password,
    );
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }
    
    // Hash new password
    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);
    user.password = hashedPassword;
    
    await this.usersRepository.save(user);
  }

  async getProfile(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.findOne(id);
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

