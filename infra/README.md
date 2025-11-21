# Infrastructure

Docker Compose setup for MarketplaceX development environment.

## Services

- **PostgreSQL**: Database
- **Redis**: Cache and queue
- **MinIO**: S3-compatible object storage
- **Elasticsearch**: Search engine
- **Kibana**: Elasticsearch GUI for logs, dashboards, and visualizations
- **Kafka**: Message broker
- **Zookeeper**: Kafka dependency

## Usage

Start all services:
```bash
docker-compose up -d
```

Stop all services:
```bash
docker-compose down
```

View logs:
```bash
docker-compose logs -f
```

## Access

- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
- MinIO Console: `http://localhost:9001` (minioadmin/minioadmin)
- Elasticsearch: `http://localhost:9200`
- Kibana: `http://localhost:5601`
- Kafka: `localhost:9092`

