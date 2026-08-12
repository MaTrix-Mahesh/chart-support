# Chart Support — Sprint 16 Release

A production-ready real-time customer chat support application and analytics console tailored for an electronics repair shop. Built with the MERN stack and enhanced with server-side Google Gemini AI insights, standardized error handling, request validation, rate limiting, and responsive design.

## Features

- **Real-Time Customer Support**: Live messaging with staff, customer queue management, and WebSockets powered by Socket.io.
- **AI Chart Insights**: Server-side Google Gemini integration for automated analytical commentary, trend analysis, and actionable recommendations (`POST /api/ai/insights`).
- **Standardized API & Error Handling**: Unified JSON responses for success (`{ success: true, ... }`) and errors (`{ success: false, message: "..." }`). Mongoose `CastError` handled cleanly with 400 Bad Request status.
- **Request Validation**: Pre-controller body validation using `express-validator` to reject malformed data.
- **Rate Limiting**: Protected endpoints using `express-rate-limit` (strict 10 requests per 15 min limit for AI operations, 20 per 15 min for auth, 200 per 15 min for standard APIs).
- **Asynchronous UX & Mobile Navigation**: Skeletons, spinners, empty state illustrations, toast notifications via `react-hot-toast`, and responsive drawer navigation.

---

## Tech Stack

### Frontend
- **Framework**: React 18 (Vite)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Notifications**: react-hot-toast
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios with refresh token interceptors
- **Real-time**: Socket.io Client

### Backend
- **Runtime**: Node.js & Express.js
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.io Server
- **Security**: Helmet, CORS, XSS-Clean, Cookie Parser, JWT Auth, Express Rate Limit
- **Validation**: express-validator

### AI Microservice
- **SDK**: Google Generative AI Node SDK (`@google/generative-ai`)
- **Model**: Google Gemini 1.5 Flash

---

## Environment Variables

Create `.env` inside `server/` using the following schema (never commit secrets to version control):

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=8h
JWT_REFRESH_EXPIRES_IN=7d
MONGODB_URI=mongodb://127.0.0.1:27017/chart-support
CLIENT_URL=http://localhost:5173
ADMIN_USERNAME=admin
ADMIN_PASSWORD=password
ADMIN_EMAIL=admin@chart-support.com
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## Local Setup

### 1. Install Dependencies
```bash
# From workspace root
npm install

# Or separately
cd server && npm install
cd ../client && npm install
```

### 2. Run Development Server
```bash
# Run client and server concurrently from root
npm run dev

# Or run individually
npm run dev:server   # Backend on http://localhost:5000
npm run dev:client   # Frontend on http://localhost:5173
```

---

## AI Endpoint Specification

### `POST /api/ai/insights`

Requires JWT Authorization header (`Bearer <token>`).

#### Sample Request Payload:
```json
{
  "chartTitle": "Support Performance & Metrics",
  "chartType": "bar",
  "data": [
    { "label": "Active Chats", "value": 5 },
    { "label": "Waiting Customers", "value": 2 },
    { "label": "Closed Chats", "value": 18 },
    { "label": "Resolved Today", "value": 12 },
    { "label": "Total Messages", "value": 142 }
  ]
}
```

#### Sample Response (200 OK):
```json
{
  "success": true,
  "data": {
    "summary": "Support resolution performance is strong with 18 closed chats and high overall message volume.",
    "insights": [
      "Closed chats represent the majority of customer interactions.",
      "Waiting customer queue remains low at 2 pending requests.",
      "High message density per chat indicates thorough staff support."
    ],
    "recommendation": "Maintain active staffing during peak morning hours to keep wait times low."
  }
}
```

#### Error Responses:
- `400 Bad Request`: Validation failure or missing chart data.
- `401 Unauthorized`: Missing or invalid JWT token.
- `429 Too Many Requests`: Exceeded 10 requests per 15 minutes limit.
- `500 Internal Server Error`: Unconfigured API key or AI parsing error.

---

## Production Build & Deployment

```bash
# Build Vite frontend assets
npm run build

# Start production server (serves client static assets)
npm start
```

### Deployment Configuration:
- **Frontend**: Deployed to Vercel (or served static via Express in production mode).
- **Backend**: Deployed to Render / Railway with MongoDB Atlas URI and `GEMINI_API_KEY` environment variables configured.

---

## License

MIT © 2026 Chart Support
