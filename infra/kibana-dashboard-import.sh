#!/bin/bash

# Script สำหรับ import Kibana Dashboard
# ใช้หลังจาก Kibana เริ่มต้นแล้ว

KIBANA_URL="http://localhost:5601"
DASHBOARD_FILE="kibana-dashboard.json"

echo "Waiting for Kibana to be ready..."
sleep 30

echo "Importing Kibana Index Patterns..."

# สร้าง Index Patterns ผ่าน API
curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/search-history" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "search-history-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern search-history-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/user-activity" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "user-activity-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern user-activity-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/product-events" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "product-events-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern product-events-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/order-events" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "order-events-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern order-events-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/cart-events" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "cart-events-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern cart-events-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/payment-events" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "payment-events-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern payment-events-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/review-events" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "review-events-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern review-events-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/error-logs" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "error-logs-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern error-logs-* may already exist"

curl -X POST "$KIBANA_URL/api/saved_objects/index-pattern/api-logs" \
  -H "kbn-xsrf: true" \
  -H "Content-Type: application/json" \
  -d '{
    "attributes": {
      "title": "api-logs-*",
      "timeFieldName": "timestamp"
    }
  }' 2>/dev/null || echo "Index pattern api-logs-* may already exist"

echo ""
echo "Index Patterns created successfully!"
echo ""
echo "Next steps:"
echo "1. Open Kibana at http://localhost:5601"
echo "2. Go to Stack Management > Index Patterns to verify"
echo "3. Create Visualizations and Dashboard manually (see kibana-setup.md)"
echo ""
echo "Or use the manual setup guide in kibana-setup.md"

