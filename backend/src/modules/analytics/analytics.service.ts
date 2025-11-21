import { Injectable } from '@nestjs/common';
import { ElasticsearchService } from '../elasticsearch/elasticsearch.service';
import { ElasticsearchService as NestElasticsearchService } from '@nestjs/elasticsearch';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly elasticsearchService: ElasticsearchService,
    private readonly nestElasticsearchService: NestElasticsearchService,
  ) {}

  async getSearchHistory(userId?: string, limit: number = 20) {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0];
    const index = `search-history-${dateStr}`;

    try {
      const query: any = {
        index,
        body: {
          query: {
            bool: {
              must: [
                {
                  match: {
                    type: 'search.performed',
                  },
                },
              ],
            },
          },
          sort: [
            {
              timestamp: {
                order: 'desc',
              },
            },
          ],
          size: limit,
        },
      };

      if (userId) {
        query.body.query.bool.must.push({
          match: {
            userId,
          },
        });
      }

      const result = await this.nestElasticsearchService.search(query);
      return result.hits.hits.map((hit: any) => ({
        id: hit._id,
        query: hit._source.query,
        timestamp: hit._source.timestamp,
        resultsCount: hit._source.resultsCount,
        filters: hit._source.filters,
        userId: hit._source.userId,
      }));
    } catch (error) {
      // If index doesn't exist, return empty array
      if (error.statusCode === 404) {
        return [];
      }
      throw error;
    }
  }

  async getPopularSearches(limit: number = 10, days: number = 7) {
    const indices: string[] = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      indices.push(`search-history-${dateStr}`);
    }

    try {
      const result = await this.nestElasticsearchService.search({
        index: indices.join(','),
        body: {
          size: 0,
          query: {
            match: {
              type: 'search.performed',
            },
          },
          aggs: {
            popular_searches: {
              terms: {
                field: 'query.keyword',
                size: limit,
              },
            },
          },
        },
      });

      return (result.aggregations as any).popular_searches.buckets.map(
        (bucket: any) => ({
          query: bucket.key,
          count: bucket.doc_count,
        }),
      );
    } catch (error) {
      if (error.statusCode === 404) {
        return [];
      }
      throw error;
    }
  }

  async getUserActivity(userId: string, limit: number = 50) {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0];
    const index = `user-activity-${dateStr}`;

    try {
      const result = await this.nestElasticsearchService.search({
        index,
        body: {
          query: {
            bool: {
              must: [
                {
                  match: {
                    userId,
                  },
                },
              ],
            },
          },
          sort: [
            {
              timestamp: {
                order: 'desc',
              },
            },
          ],
          size: limit,
        },
      });

      return result.hits.hits.map((hit: any) => hit._source);
    } catch (error) {
      if (error.statusCode === 404) {
        return [];
      }
      throw error;
    }
  }

  async getErrorLogs(limit: number = 50, days: number = 1) {
    const indices: string[] = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      indices.push(`error-logs-${dateStr}`);
    }

    try {
      const result = await this.nestElasticsearchService.search({
        index: indices.join(','),
        body: {
          query: {
            match: {
              type: 'error.occurred',
            },
          },
          sort: [
            {
              timestamp: {
                order: 'desc',
              },
            },
          ],
          size: limit,
        },
      });

      return result.hits.hits.map((hit: any) => hit._source);
    } catch (error) {
      if (error.statusCode === 404) {
        return [];
      }
      throw error;
    }
  }

  async getApiLogs(limit: number = 100, days: number = 1) {
    const indices: string[] = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      indices.push(`api-logs-${dateStr}`);
    }

    try {
      const result = await this.nestElasticsearchService.search({
        index: indices.join(','),
        body: {
          query: {
            match: {
              type: 'api.request',
            },
          },
          sort: [
            {
              timestamp: {
                order: 'desc',
              },
            },
          ],
          size: limit,
        },
      });

      return result.hits.hits.map((hit: any) => hit._source);
    } catch (error) {
      if (error.statusCode === 404) {
        return [];
      }
      throw error;
    }
  }

  async queryEvents(filters: {
    eventType?: string;
    userId?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
    query?: string;
  }) {
    const { eventType, userId, startDate, endDate, limit = 50, offset = 0, query } = filters;

    // Build date range for indices
    const indices: string[] = [];
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const current = new Date(start);
      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0];
        // Add all possible index patterns
        indices.push(`search-history-${dateStr}`);
        indices.push(`user-activity-${dateStr}`);
        indices.push(`product-events-${dateStr}`);
        indices.push(`order-events-${dateStr}`);
        indices.push(`error-logs-${dateStr}`);
        indices.push(`api-logs-${dateStr}`);
        indices.push(`events-${dateStr}`);
        current.setDate(current.getDate() + 1);
      }
    } else {
      // Default to last 7 days
      for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        indices.push(`search-history-${dateStr}`);
        indices.push(`user-activity-${dateStr}`);
        indices.push(`product-events-${dateStr}`);
        indices.push(`order-events-${dateStr}`);
        indices.push(`error-logs-${dateStr}`);
        indices.push(`api-logs-${dateStr}`);
        indices.push(`events-${dateStr}`);
      }
    }

    // Build query
    const mustConditions: any[] = [];

    if (eventType) {
      mustConditions.push({
        match: {
          type: eventType,
        },
      });
    }

    if (userId) {
      mustConditions.push({
        match: {
          userId,
        },
      });
    }

    if (startDate || endDate) {
      const range: any = {};
      if (startDate) range.gte = startDate;
      if (endDate) range.lte = endDate;
      mustConditions.push({
        range: {
          timestamp: range,
        },
      });
    }

    if (query) {
      mustConditions.push({
        multi_match: {
          query,
          fields: ['type', 'query', 'productId', 'productName', 'message', 'path'],
          fuzziness: 'AUTO',
        },
      });
    }

    // Build query body - use match_all if no filters
    const queryBody: any = mustConditions.length > 0
      ? {
          bool: {
            must: mustConditions,
          },
        }
      : {
          match_all: {},
        };

    try {
      const result = await this.nestElasticsearchService.search({
        index: indices.join(','),
        body: {
          query: queryBody,
          sort: [
            {
              timestamp: {
                order: 'desc',
              },
            },
          ],
          from: offset,
          size: limit,
        },
      });

      // Handle Elasticsearch 7+ total format (can be object with value property)
      const total = typeof result.hits.total === 'object' 
        ? result.hits.total.value 
        : result.hits.total;

      return {
        total: total || 0,
        events: result.hits.hits.map((hit: any) => ({
          id: hit._id,
          index: hit._index,
          ...hit._source,
        })),
      };
    } catch (error) {
      if (error.statusCode === 404) {
        return { total: 0, events: [] };
      }
      throw error;
    }
  }

  async getEventStats(days: number = 7) {
    const indices: string[] = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      indices.push(`search-history-${dateStr}`);
      indices.push(`user-activity-${dateStr}`);
      indices.push(`product-events-${dateStr}`);
      indices.push(`order-events-${dateStr}`);
      indices.push(`error-logs-${dateStr}`);
      indices.push(`api-logs-${dateStr}`);
      indices.push(`events-${dateStr}`);
    }

    try {
      const result = await this.nestElasticsearchService.search({
        index: indices.join(','),
        body: {
          size: 0,
          aggs: {
            event_types: {
              terms: {
                field: 'type.keyword',
                size: 20,
              },
            },
            events_over_time: {
              date_histogram: {
                field: 'timestamp',
                calendar_interval: 'day',
              },
            },
          },
        },
      });

      return {
        eventTypes: (result.aggregations as any).event_types?.buckets || [],
        eventsOverTime: (result.aggregations as any).events_over_time?.buckets || [],
      };
    } catch (error) {
      if (error.statusCode === 404) {
        return { eventTypes: [], eventsOverTime: [] };
      }
      throw error;
    }
  }
}

