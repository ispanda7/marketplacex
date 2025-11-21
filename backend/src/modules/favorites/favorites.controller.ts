import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Favorites')
@Controller('favorites')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Get user favorites' })
  findAll(@CurrentUser() user: any) {
    const userId = user.userId || user.id;
    return this.favoritesService.findAll(userId);
  }

  @Post(':productId')
  @ApiOperation({ summary: 'Add product to favorites' })
  async add(@CurrentUser() user: any, @Param('productId') productId: string) {
    try {
      const userId = user?.userId || user?.id;
      if (!userId) {
        throw new Error('User ID not found');
      }
      return await this.favoritesService.add(userId, productId);
    } catch (error) {
      console.error('Error in favorites controller add:', error);
      throw error;
    }
  }

  @Delete(':productId')
  @ApiOperation({ summary: 'Remove product from favorites' })
  remove(@CurrentUser() user: any, @Param('productId') productId: string) {
    const userId = user.userId || user.id;
    return this.favoritesService.remove(userId, productId);
  }
}

