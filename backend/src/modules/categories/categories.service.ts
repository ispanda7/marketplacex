import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Product } from '../products/entities/product.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const category = this.categoryRepository.create({
      ...createCategoryDto,
      displayOrder: createCategoryDto.displayOrder ?? 0,
      isActive: createCategoryDto.isActive ?? true,
    });
    return this.categoryRepository.save(category);
  }

  async findAll(activeOnly: boolean = false): Promise<Category[]> {
    const query = this.categoryRepository.createQueryBuilder('category');

    if (activeOnly) {
      query.where('category.isActive = :isActive', { isActive: true });
    }

    query.orderBy('category.displayOrder', 'ASC').addOrderBy('category.name', 'ASC');

    const categories = await query.getMany();

    // Update product count for each category
    for (const category of categories) {
      const count = await this.productRepository
        .createQueryBuilder('product')
        .where('product.status = :status', { status: 'active' })
        .andWhere('product.categories LIKE :category', {
          category: `%${category.slug}%`,
        })
        .getCount();
      category.productCount = count;
    }

    return categories;
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }

    // Update product count
    const count = await this.productRepository
      .createQueryBuilder('product')
      .where('product.status = :status', { status: 'active' })
      .andWhere('product.categories LIKE :category', {
        category: `%${category.slug}%`,
      })
      .getCount();
    category.productCount = count;

    return category;
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { slug },
    });

    if (!category) {
      throw new NotFoundException(`Category with slug ${slug} not found`);
    }

    // Update product count
    const count = await this.productRepository
      .createQueryBuilder('product')
      .where('product.status = :status', { status: 'active' })
      .andWhere('product.categories LIKE :category', {
        category: `%${category.slug}%`,
      })
      .getCount();
    category.productCount = count;

    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    Object.assign(category, updateCategoryDto);
    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);
  }
}

