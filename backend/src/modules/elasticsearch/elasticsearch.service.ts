import { Injectable } from '@nestjs/common';
import { ElasticsearchService as NestElasticsearchService } from '@nestjs/elasticsearch';

@Injectable()
export class ElasticsearchService {
  constructor(
    private readonly elasticsearchService: NestElasticsearchService,
  ) {}

  // Generic index method for events
  async index(params: {
    index: string;
    id: string;
    body: any;
  }) {
    return this.elasticsearchService.index(params);
  }

  async indexProduct(product: any) {
    return this.elasticsearchService.index({
      index: 'products',
      id: product.id,
      body: {
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        categories: product.categories,
        sellerId: product.sellerId,
        status: product.status,
      },
    });
  }

  async searchProducts(query: string, filters?: any) {
    const searchQuery: any = {
      index: 'products',
      body: {
        query: {
          bool: {
            must: [
              {
                multi_match: {
                  query,
                  fields: ['name^3', 'description'],
                  fuzziness: 'AUTO',
                },
              },
            ],
          },
        },
      },
    };

    if (filters?.categories) {
      searchQuery.body.query.bool.filter = [
        { terms: { categories: filters.categories } },
      ];
    }

    if (filters?.priceRange) {
      searchQuery.body.query.bool.filter = [
        ...(searchQuery.body.query.bool.filter || []),
        {
          range: {
            price: {
              gte: filters.priceRange.min,
              lte: filters.priceRange.max,
            },
          },
        },
      ];
    }

    const result = await this.elasticsearchService.search(searchQuery);
    return result.hits.hits.map((hit: any) => hit._source);
  }

  async deleteProduct(productId: string) {
    return this.elasticsearchService.delete({
      index: 'products',
      id: productId,
    });
  }
}

