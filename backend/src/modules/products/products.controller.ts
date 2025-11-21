import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create product (Seller only)' })
  create(@Body() createProductDto: CreateProductDto, @CurrentUser() user: any) {
    // Get sellerId from user
    // This is simplified - in real app, get sellerId from user.seller.id
    return this.productsService.create(createProductDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all products' })
  findAll(@Query() query: any, @Req() req: Request) {
    const userId = (req as any).user?.id;
    const ipAddress = req.ip || (req as any).connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.productsService.findAll(query, userId, ipAddress, userAgent);
  }

  @Get('home-feed')
  @ApiOperation({ summary: 'Get home feed (new products, top sellers, flash sale)' })
  getHomeFeed() {
    return this.productsService.getHomeFeed();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  findOne(@Param('id') id: string, @Req() req: Request) {
    const userId = (req as any).user?.id;
    const ipAddress = req.ip || (req as any).connection?.remoteAddress;
    const userAgent = req.headers['user-agent'];
    return this.productsService.findOne(id, userId, ipAddress, userAgent);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update product (Seller only)' })
  update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @CurrentUser() user: any,
  ) {
    return this.productsService.update(id, updateProductDto, user.userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete product (Seller only)' })
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.productsService.remove(id, user.userId);
  }
}

