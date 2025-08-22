# Frontend Integration with Backend and ML Services

## 🎯 Overview
This document outlines the changes made to connect the Meshless frontend with the deployed backend and ML services.

## 🔗 Service URLs
- **Backend**: https://meshless-backend.onrender.com
- **ML Service**: https://meshchain-production.up.railway.app

## 📁 Files Created/Modified

### ✅ New Files Created

1. **`lib/api.ts`** - Core API configuration and utilities
   - Centralized API configuration with environment variable support
   - Generic `apiCall()` function for backend requests
   - Specialized `mlApiCall()` function for ML service requests
   - Automatic authentication token handling

2. **`lib/connection-test.ts`** - Connection testing utilities
   - Comprehensive connection testing framework
   - Health check functions for both services
   - Endpoint testing with timeout handling
   - Performance metrics and reporting

3. **`app/test-connections/page.tsx`** - Connection test interface
   - Interactive UI for testing API connections
   - Quick test and full test options
   - Visual status indicators and detailed results

4. **`.env.local`** - Environment variables
   - `NEXT_PUBLIC_BACKEND_URL=https://meshless-backend.onrender.com`
   - `NEXT_PUBLIC_ML_URL=https://meshchain-production.up.railway.app`

### 🔄 Files Modified

5. **`lib/ml-predictions.ts`** - Updated ML service integration
   - ✅ Fixed endpoint URLs to match ML service API
   - ✅ Added proper request/response mapping
   - ✅ Maintained fallback functionality
   - ✅ Added error handling and timeout support

6. **`lib/auth.ts`** - Updated authentication service
   - ✅ Replaced mock authentication with real API calls
   - ✅ Added token-based authentication
   - ✅ Integrated with backend `/api/auth` endpoints

7. **`lib/emergency.ts`** - Updated emergency service
   - ✅ Connected to backend `/api/emergency` endpoints
   - ✅ Added real message sending functionality
   - ✅ Maintained existing interface compatibility

8. **`lib/sessions.ts`** - Updated session management
   - ✅ Connected to backend `/api/mesh` endpoints
   - ✅ Added real session creation and retrieval

9. **`next.config.mjs`** - Updated Next.js configuration
   - ✅ Added API rewrites for proxy support
   - ✅ Enhanced error handling configuration

## 🔌 API Endpoint Mapping

### Backend Endpoints Connected
| Frontend Function | Backend Endpoint | Status |
|------------------|------------------|---------|
| `authService.register()` | `POST /api/auth/register` | ✅ |
| `authService.login()` | `POST /api/auth/login` | ✅ |
| `authService.getCurrentUser()` | `GET /api/auth/me` | ✅ |
| `emergencyService.sendEmergencyMessage()` | `POST /api/emergency/send` | ✅ |
| `emergencyService.getEmergencyMessages()` | `GET /api/emergency/peer/:peerId` | ✅ |
| `sessionService.createSession()` | `POST /api/mesh/sessions/start` | ✅ |
| `sessionService.getActiveSessions()` | `GET /api/mesh/peers` | ✅ |

### ML Service Endpoints Connected
| Frontend Function | ML Endpoint | Status |
|------------------|-------------|---------|
| `mlPredictionService.predictLinkQuality()` | `POST /predict/link_quality` | ✅ |
| `mlPredictionService.predictBandwidth()` | `POST /predict/usage` | ✅ |
| `mlPredictionService.detectAnomalies()` | `POST /predict/anomaly` | ✅ |
| `mlPredictionService.optimizeSOSRouting()` | `POST /predict/sos` | ✅ |

## 🚀 Quick Start

### 1. Test Connections
Visit `http://localhost:3000/test-connections` to verify all API connections are working.

### 2. Environment Setup
The `.env.local` file has been created with production URLs. For local development, you can modify these URLs:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
NEXT_PUBLIC_ML_URL=http://localhost:8000
```

### 3. Run the Frontend
```bash
cd frontend
npm run dev
```

## 🔧 Configuration Details

### API Configuration (`lib/api.ts`)
- Automatic environment detection (dev vs production)
- JWT token management
- Request/response error handling
- Timeout configuration (10s for health checks, 5s for regular requests)

### Connection Testing (`lib/connection-test.ts`)
- Health check endpoints: `/` (backend), `/health` (ML)
- Performance monitoring with response time tracking
- Comprehensive error reporting
- Batch testing capabilities

## ⚠️ Important Notes

### Still Using Mock Data
The following services still use mock data and need to be connected:
- `lib/provider.ts` - Provider dashboard metrics
- `lib/consumer.ts` - Consumer usage statistics
- `lib/blockchain.ts` - Wallet and transaction data
- `lib/admin.ts` - Admin panel functionality

### Authentication Flow
1. User logs in through `authService.login()`
2. JWT token is stored in `localStorage`
3. Token is automatically included in subsequent API requests
4. Token validation happens via `/api/auth/me` endpoint

### Error Handling
- All API calls include try-catch blocks
- Fallback to mock data when APIs are unavailable
- Timeout handling for slow responses
- User-friendly error messages

## 🎯 Next Steps

1. **Complete Integration**: Connect remaining mock services (provider, consumer, blockchain, admin)
2. **Error UI**: Add user-facing error messages and retry mechanisms
3. **Loading States**: Implement loading indicators for API calls
4. **Caching**: Add response caching for frequently accessed data
5. **WebSocket**: Implement real-time features using backend WebSocket support

## 🧪 Testing

### Quick Test
```typescript
import { quickConnectionTest } from './lib/connection-test'

const result = await quickConnectionTest()
console.log('Backend:', result.backend ? '✅' : '❌')
console.log('ML Service:', result.ml ? '✅' : '❌')
```

### Full Test
```typescript
import { connectionTester } from './lib/connection-test'

const results = await connectionTester.runAllTests()
const health = connectionTester.getHealthStatus()
```

## 📊 Current Status

✅ **Completed**:
- Core API infrastructure
- ML service integration
- Authentication system
- Emergency messaging
- Session management
- Connection testing framework

⏳ **Pending**:
- Provider service integration
- Consumer service integration
- Blockchain service integration
- Admin panel integration
- Real-time WebSocket connection
- Error handling UI components

The frontend is now properly connected to your deployed backend and ML services! 🎉
