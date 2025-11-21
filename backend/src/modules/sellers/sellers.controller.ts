import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SellersService } from './sellers.service';
import { CreateSellerDto } from './dto/create-seller.dto';
import { UpdateSellerDto } from './dto/update-seller.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Sellers')
@Controller('sellers')
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create seller profile' })
  create(@Body() createSellerDto: CreateSellerDto, @CurrentUser() user: any) {
    return this.sellersService.create(createSellerDto, user.userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all sellers' })
  findAll() {
    return this.sellersService.findAll();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current seller profile' })
  async getMySeller(@CurrentUser() user: any) {
    const seller = await this.sellersService.findByUserId(user.userId);
    if (!seller) {
      throw new NotFoundException('Seller profile not found');
    }
    return seller;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get seller by ID' })
  findOne(@Param('id') id: string) {
    return this.sellersService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update seller profile' })
  update(@Param('id') id: string, @Body() updateSellerDto: UpdateSellerDto) {
    return this.sellersService.update(id, updateSellerDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete seller profile' })
  remove(@Param('id') id: string) {
    return this.sellersService.remove(id);
  }
}

