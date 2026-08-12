# Sprint 16 — Prompts & AI-Assisted Development Log

This document records the AI-assisted development workflow, prompts, technical design decisions, testing routines, and outcome for the Sprint 16 submission of the `chart-support` project.

---

## 1. Project Context
`chart-support` is a MERN-stack real-time customer support platform for an electronics repair shop. It includes staff authentication, live dashboard charts, support queue management via Socket.io WebSockets, customer lists, and system settings.

## 2. Sprint 16 Objective
Transform the existing functional codebase into a production-grade application under strict **CODE FREEZE** rules:
- Implement comprehensive backend error handling and standardized JSON response format.
- Integrate request validation (`express-validator`).
- Handle Mongoose `CastError` (invalid MongoDB ObjectIds) without server crashes.
- Build a server-side AI Microservice for AI Chart Insights (`POST /api/ai/insights`) using Google Gemini Node SDK.
- Secure API key handling (server-side environment variable only).
- Enforce strict rate limiting (`express-rate-limit`).
- Build frontend AI UI (`AiInsightsCard`) with loading, disabled, error, and toast notification states (`react-hot-toast`).
- Polish mobile navigation, responsive tables, empty states, and loading skeletons.
- Complete production code cleanup and documentation.

---

## 3. AI Feature Requirement
- **Feature**: AI Chart Insights
- **Endpoint**: `POST /api/ai/insights`
- **Goal**: Allow users to analyze existing chart metrics (active, waiting, closed chats, message count, resolution rate) and receive structured AI-generated summaries, key observations, and recommendations.

---

## 4. Prompts Used in Sprint 16

### Prompt for AI Feature Design (Backend Controller & Prompt Engineering)
> "Design a secure Express controller and router for generating AI chart insights using the Google Generative AI Node SDK (@google/generative-ai). The controller must accept chartTitle, chartType, and data array. Use a strict system instruction instructing Gemini to act as a professional data analyst, returning ONLY valid JSON matching { summary: string, insights: string[], recommendation: string }. Ensure all API keys remain strictly on the server and catch parsing failures gracefully returning HTTP 500."

### Prompt for UI Polish & UX States
> "Create a sleek React component named AiInsightsCard using Tailwind CSS and Lucide React icons. It should feature a 'Generate AI Insights' button, a loading state with spinner and animated text ('Generating insights...'), a disabled interaction state during pending requests, toast notifications on success/error via react-hot-toast, and a structured layout presenting Summary, Key Insights bullet points, and an actionable Recommendation box."

### Prompt for Error Handling & MongoDB CastError
> "Update the central Express error handler to intercept Mongoose CastError and ObjectId kind errors. Return a 400 Bad Request response with JSON { success: false, message: 'Invalid resource ID' }. Ensure internal stack traces are hidden in production environments."

### Prompt for Request Validation & Rate Limiting
> "Standardize all API error responses for validation failure using express-validator to return HTTP 400 Bad Request with { success: false, message: '...', errors: [...] }. Add an aiLimiter instance in express-rate-limit capping requests to 10 per 15 minutes with a standard 429 response."

---

## 5. Important Implementation Decisions

1. **Architecture & Security**:
   - Google Gemini SDK (`@google/generative-ai`) is strictly called on the Node.js backend.
   - `GEMINI_API_KEY` is loaded from server `.env` and never exposed to Vite frontend bundles or client network payloads.

2. **Validation & Normalization**:
   - Validation occurs pre-controller execution via `express-validator` middleware array.
   - AI responses are sanitized by stripping markdown code fences (` ```json `) prior to `JSON.parse`. Fallback defaults are provided if optional schema properties are omitted by the AI model.

3. **Code Freeze Compliance**:
   - Preserved all existing MongoDB models (`User`, `Chat`), Socket.io events, JWT authentication architecture, and React Router pages.
   - Integrated `AiInsightsCard` directly into `AnalyticsPage.jsx` and `DashboardPage.jsx` without inventing new macro-features or collection schemas.

---

## 6. Testing Performed

- **Valid AI Request**: `POST /api/ai/insights` with structured chart data returning `200 OK` and formatted JSON object.
- **Malformed Request**: `POST /api/ai/insights` with empty payload returning `400 Bad Request` validation error.
- **Invalid Mongo ID**: `GET /api/chat/invalid-object-id` returning `400 Bad Request` ("Invalid resource ID") without crashing server.
- **Rate Limiting**: Repeated `/api/ai/insights` requests triggering `429 Too Many Requests`.
- **Frontend UX**: Verified loading spinners, disabled double-click states, toast notifications on success/failure, and mobile viewport responsive behavior (320px to 1024px+).

---

## 7. Final Result

The `chart-support` application is fully polished, stable, secure, and ready for **Sprint 16** production submission.
