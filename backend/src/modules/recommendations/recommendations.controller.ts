import { Controller, Get, Query, UseGuards, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RecommendationsService } from './recommendations.service';

@ApiTags('Recommendations')
@Controller('recommendations')
export class RecommendationsController {
  constructor(
    private readonly recommendationsService: RecommendationsService,
  ) {}

  @Get('for-you')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get personalized product recommendations' })
  async getForYou(
    @CurrentUser() user: any,
    @Query('limit') limit?: string,
  ) {
    const userId = user.id || user.userId;
    return this.recommendationsService.getRecommendations(
      userId,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending products' })
  async getTrending(@Query('limit') limit?: string) {
    return this.recommendationsService.getTrendingProducts(
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('related/:productId')
  @ApiOperation({ summary: 'Get related products' })
  async getRelated(
    @Param('productId') productId: string,
    @Query('limit') limit?: string,
  ) {
    return this.recommendationsService.getRelatedProducts(
      productId,
      limit ? parseInt(limit) : 10,
    );
  }
}

