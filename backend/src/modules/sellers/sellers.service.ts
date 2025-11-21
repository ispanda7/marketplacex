import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Seller } from './entities/seller.entity';
import { CreateSellerDto } from './dto/create-seller.dto';
import { UpdateSellerDto } from './dto/update-seller.dto';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class SellersService {
  constructor(
    @InjectRepository(Seller)
    private sellersRepository: Repository<Seller>,
    private redisService: RedisService,
  ) {}

  async create(createSellerDto: CreateSellerDto, userId: string) {
    const seller = this.sellersRepository.create({
      ...createSellerDto,
      userId,
    });
    return this.sellersRepository.save(seller);
  }

  async findAll() {
    const cacheKey = 'sellers:all';
    
    // Try cache first
    const cached = await this.redisService.get<Seller[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const sellers = await this.sellersRepository.find({
      relations: ['user'],
      order: { totalSales: 'DESC' },
    });

    // Cache for 5 minutes
    await this.redisService.set(cacheKey, sellers, 300);

    return sellers;
  }

  async findOne(id: string) {
    const cacheKey = `seller:${id}`;
    
    // Try cache first
    const cached = await this.redisService.get<Seller>(cacheKey);
    if (cached) {
      return cached;
    }

    const seller = await this.sellersRepository.findOne({
      where: { id },
      relations: ['user', 'products'],
    });
    if (!seller) {
      throw new NotFoundException(`Seller with ID ${id} not found`);
    }

    // Cache for 10 minutes
    await this.redisService.set(cacheKey, seller, 600);

    return seller;
  }

  async findByUserId(userId: string) {
    const cacheKey = `seller:user:${userId}`;
    
    // Try cache first
    const cached = await this.redisService.get<Seller>(cacheKey);
    if (cached) {
      return cached;
    }

    const seller = await this.sellersRepository.findOne({
      where: { userId },
      relations: ['user'],
    });

    if (seller) {
      // Cache for 10 minutes
      await this.redisService.set(cacheKey, seller, 600);
      // Also cache by ID
      await this.redisService.set(`seller:${seller.id}`, seller, 600);
    }

    return seller;
  }

  async update(id: string, updateSellerDto: UpdateSellerDto) {
    const seller = await this.findOne(id);
    Object.assign(seller, updateSellerDto);
    const updatedSeller = await this.sellersRepository.save(seller);
    
    // Invalidate caches
    await this.redisService.del(`seller:${id}`);
    await this.redisService.del(`seller:user:${seller.userId}`);
    await this.redisService.del('sellers:all');
    
    return updatedSeller;
  }

  async remove(id: string) {
    const seller = await this.findOne(id);
    
    // Invalidate caches
    await this.redisService.del(`seller:${id}`);
    await this.redisService.del(`seller:user:${seller.userId}`);
    await this.redisService.del('sellers:all');
    
    await this.sellersRepository.remove(seller);
  }
}

