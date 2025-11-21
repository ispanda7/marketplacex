import { Injectable, UnauthorizedException, ConflictException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { KafkaProducerService } from '../kafka/kafka-producer.service';
import { EventType, UserActivityEvent } from '../../common/events/event.types';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @Inject(forwardRef(() => KafkaProducerService))
    private kafkaProducerService: KafkaProducerService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Remove password from user object
    const { password, ...userWithoutPassword } = user;

    const payload = { email: user.email, sub: user.id, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    });

    // Publish login event
    const loginEvent: Omit<UserActivityEvent, 'id' | 'timestamp'> = {
      type: EventType.USER_LOGIN,
      userId: user.id,
      email: user.email,
    };
    this.kafkaProducerService.publishEvent(loginEvent).catch((error) => {
      console.error('Failed to publish login event:', error);
    });

    return {
      accessToken,
      refreshToken,
      user: userWithoutPassword,
    };
  }

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });

    // Remove password from user object
    const { password, ...userWithoutPassword } = user;

    const payload = { email: user.email, sub: user.id, role: user.role };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
    });

    // Publish register event
    const registerEvent: Omit<UserActivityEvent, 'id' | 'timestamp'> = {
      type: EventType.USER_REGISTER,
      userId: user.id,
      email: user.email,
    };
    this.kafkaProducerService.publishEvent(registerEvent).catch((error) => {
      console.error('Failed to publish register event:', error);
    });

    return {
      accessToken,
      refreshToken,
      user: userWithoutPassword,
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });
      const user = await this.usersService.findOne(payload.sub);
      if (!user) {
        throw new UnauthorizedException();
      }

      const newPayload = { email: user.email, sub: user.id, role: user.role };
      return {
        accessToken: this.jwtService.sign(newPayload),
      };
    } catch (e) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string) {
    // Publish logout event
    const logoutEvent: Omit<UserActivityEvent, 'id' | 'timestamp'> = {
      type: EventType.USER_LOGOUT,
      userId,
    };
    this.kafkaProducerService.publishEvent(logoutEvent).catch((error) => {
      console.error('Failed to publish logout event:', error);
    });
    return { message: 'Logged out successfully' };
  }

  async socialLogin(provider: string, profile: any) {
    // Implementation for social login (Google, Facebook, Apple)
    // This is a placeholder
    return null;
  }
}

