# BloomYou — Candles & Home Fragrance (Phase 1)

A premium, pastel baby-blue and white editorial landing page for **BloomYou**, built with an independent Next.js frontend and Express.js TypeScript backend.

## Project Structure

```text
/
├── frontend/   # Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Lucide Icons
├── backend/    # Node.js, Express.js, TypeScript, CORS, dotenv
└── README.md
```

## Setup & Running Locally

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
The backend runs on `http://localhost:5000` with:
- `GET /api/health` — Health check
- `POST /api/contact` — Newsletter & contact inquiry validation

### 2. Frontend
```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```
The frontend runs on `http://localhost:3000`.

## Verification Commands
- Backend: `cd backend && npm run typecheck && npm run build`
- Frontend: `cd frontend && npm run lint && npm run build`
# BloomYou
