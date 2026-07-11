# Real-Time Chat Support for Electronics Repair Shop

## Project Description
A production‑ready real‑time chat support application tailored for an electronics repair shop. Staff can log in, view active, waiting, and closed chats, and engage with customers instantly via WebSocket communication.

## Features
- Staff authentication (login / logout) with protected routes
- Live dashboard showing chat statuses and connection health
- Real‑time messaging with typing indicators, read/delivered status, timestamps
- Automatic reconnection handling and offline support UI
- Full input validation and XSS sanitisation (DOMPurify on client, xss on server)
- Accessible UI (ARIA, keyboard navigation, focus styles)
- Monochrome responsive design (black, white, gray) built with Tailwind CSS
- Analytics logging for key user actions
- Comprehensive loading, empty, and error states

## Tech Stack
- **Frontend**: React (Vite), Tailwind CSS, React Router, Socket.io client, Axios, DOMPurify
- **Backend**: Node.js, Express, Socket.io, CORS, Helmet, dotenv, express‑validator, xss, uuid

## Installation
```bash
# Clone the repo
git clone <repo-url>
cd chart-support

# Install dependencies (frontend & backend)
npm install        # installs root (includes workspaces)
# Or install separately
cd client && npm install && cd ../server && npm install
```

## Environment Variables
Create a `.env` file in `server/` based on `.env.example`:
- `PORT` – server port (default 5000)
- `JWT_SECRET` – secret for JWT tokens
- `STAFF_USERNAME` – staff login username
- `STAFF_PASSWORD` – staff login password (hashed in production)

## Running Locally
```bash
# Development (frontend + backend concurrently)
npm run dev
```
- Frontend runs on `http://localhost:5173`
- Backend runs on `http://localhost:5000`

## Building for Production
```bash
npm run build   # builds the Vite frontend
npm start       # starts the Express server serving the built assets
```

## Project Structure
```
chart-support/
├─ client/                # React app
│  ├─ src/
│  │  ├─ components/     # UI components
│  │  ├─ pages/           # Route pages
│  │  ├─ context/         # Auth & Socket contexts
│  │  ├─ hooks/           # Custom hooks
│  │  ├─ services/        # API & socket services
│  │  ├─ utils/           # Helpers (validation, analytics)
│  │  └─ App.jsx
│  ├─ public/
│  └─ vite.config.js
├─ server/                # Express + Socket.io server
│  ├─ src/
│  │  ├─ config/          # dotenv config
│  │  ├─ middleware/      # auth, error handler, validation
│  │  ├─ routes/           # auth & chat routes
│  │  ├─ controllers/      # request handlers
│  │  ├─ models/          # data models (in‑memory)
│  │  ├─ sockets/         # socket.io events
│  │  └─ index.js          # entry point
│  └─ .env.example
├─ .gitignore
├─ README.md
└─ package.json          # optional workspace root
```

## Analytics
The app logs key actions (login, logout, send message, delete message, open chat) to the console. Replace with a real analytics service as needed.

## Accessibility
- All interactive elements have ARIA labels.
- Keyboard navigation supported (Tab, Enter to send, Escape to close popups).
- Focus outlines are visible.

## License
MIT © 2026
