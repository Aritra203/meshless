# 📋 API Endpoints Request Body Documentation

## Authentication Routes (`/api/auth`)

### `POST /api/auth/register`
```json
{
  "name": "string (required)",
  "email": "string (required)",
  "password": "string (required)",
  "role": "string (optional: 'provider'|'consumer'|'admin', default: 'consumer')"
}
```

### `POST /api/auth/login`
```json
{
  "email": "string (required)",
  "password": "string (required)"
}
```

### `GET /api/auth/me`
- **No request body** (GET request with JWT token in header)

---

## Consumer Routes (`/api/consumer`)

### `POST /api/consumer/redeem`
```json
{
  "code": "string (required)"
}
```

### `GET /api/consumer/balance`
- **No request body** (GET request with JWT token)

---

## Provider Routes (`/api/provider`)

### `POST /api/provider/codes`
```json
{
  "totalMB": "number (required, > 0)",
  "count": "number (optional, default: 1, max: 50)",
  "expireHours": "number (optional, null for no expiration)"
}
```

### `GET /api/provider/codes`
- **No request body** (GET request with JWT token)

### `GET /api/provider/usage`
- **No request body** (GET request with JWT token)

---

## Gateway Routes (`/api/gateway`)

### `POST /api/gateway/authorize-code`
```json
{
  "code": "string (required)"
}
```

### `POST /api/gateway/report-usage`
```json
{
  "code": "string (required)",
  "bytes": "number (required, > 0)",
  "consumerId": "string (optional)"
}
```

---

## Blockchain Routes (`/api/blockchain`)

### `GET /api/blockchain/balance/:walletAddress`
- **No request body** (GET request with wallet address in URL params)

### `POST /api/blockchain/reward`
```json
{
  "walletAddress": "string (required)",
  "amount": "number (required)",
  "reason": "string (optional, default: 'Manual reward')"
}
```

### `POST /api/blockchain/process-rewards`
- **No request body** (processes pending rewards automatically)

### `GET /api/blockchain/network-stats`
- **No request body** (GET request)

### `GET /api/blockchain/token-stats`
- **No request body** (GET request)

### `POST /api/blockchain/estimate-reward`
```json
{
  "bytesShared": "number (required, >= 0)",
  "qualityScore": "number (optional, default: 1.0)"
}
```

---

## Mesh Network Routes (`/api/mesh`)

### `GET /api/mesh/peers`
- **No request body** (GET request)

### `GET /api/mesh/peers/:peerId`
- **No request body** (GET request with peerId in URL params)

### `POST /api/mesh/find-provider`
```json
{
  "location": "object (required)",
  "requiredBandwidth": "number (optional, default: 1)"
}
```

### `POST /api/mesh/sessions/start`
```json
{
  "providerId": "string (required)",
  "consumerId": "string (required)"
}
```

### `POST /api/mesh/sessions/:sessionId/end`
```json
{
  "bytesTransferred": "number (optional)",
  "quality": {
    "uptime": "number (optional)",
    "avgBandwidth": "number (optional)",
    "avgLatency": "number (optional)"
  }
}
```

### `GET /api/mesh/sessions/:sessionId`
- **No request body** (GET request with sessionId in URL params)

### `GET /api/mesh/peers/:peerId/sessions`
- **No request body** (GET request with query params: `page`, `limit`)

### `GET /api/mesh/stats`
- **No request body** (GET request)

---

## Emergency Routes (`/api/emergency`)

### `POST /api/emergency/send`
```json
{
  "fromPeer": "string (required)",
  "toPeer": "string (optional, null for broadcast)",
  "content": "string (required)",
  "priority": "string (optional: 'low'|'medium'|'high'|'emergency', default: 'medium')",
  "messageType": "string (optional: 'text'|'sos'|'alert', default: 'text')",
  "location": {
    "lat": "number (optional)",
    "lng": "number (optional)"
  },
  "ttl": "number (optional, default: 24, hours)"
}
```

### `GET /api/emergency/peer/:peerId`
- **No request body** (GET request with query params: `priority`, `messageType`, `limit`)

### `POST /api/emergency/nearby`
```json
{
  "location": {
    "lat": "number (required)",
    "lng": "number (required)"
  },
  "radius": "number (optional, default: 10, in km)",
  "priority": "string (optional: 'high'|'emergency')"
}
```

### `POST /api/emergency/:messageId/delivered`
```json
{
  "deliveredBy": "string (required)"
}
```

### `GET /api/emergency/stats`
- **No request body** (GET request)

### `POST /api/emergency/sos`
```json
{
  "fromPeer": "string (required)",
  "location": {
    "lat": "number (required)",
    "lng": "number (required)"
  },
  "details": "string (optional, default: 'SOS - Need immediate assistance')"
}
```

---

## Leaderboard Routes (`/api/leaderboard`)

### `GET /api/leaderboard`
- **No request body** (GET request)

---

## General Notes

### Authentication Requirements
- Most endpoints require JWT token in Authorization header: `Bearer <token>`
- Role-based access control applies to specific endpoints
- Public endpoints: health check (`/`), leaderboard, some mesh stats

### Request Headers
```
Content-Type: application/json
Authorization: Bearer <jwt-token> (for protected routes)
```

### Response Format
All endpoints return JSON in this general format:
```json
{
  "success": boolean,
  "data": object|array,
  "error": "string (if success: false)",
  "message": "string (optional)"
}
```

### URL Parameters
- `:walletAddress` - Ethereum wallet address
- `:peerId` - Unique peer identifier
- `:sessionId` - Session identifier
- `:messageId` - Emergency message identifier

### Query Parameters
- `page` - Page number for pagination (default: 1)
- `limit` - Items per page (default: varies by endpoint)
- `priority` - Filter by priority level
- `messageType` - Filter by message type
