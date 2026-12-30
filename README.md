# Restaurant Real-Time Food Ordering System

A complete MERN MVP for customer ordering, admin operations and kitchen fulfillment.

## Project structure

- `frontend/` - React 19 + Vite + Tailwind CSS customer/admin/kitchen app
- `backend/` - Express + Mongoose + Socket.IO API

## Prerequisites

- Node.js 20+
- MongoDB Atlas cluster (or local MongoDB)
- Cloudinary account (optional for local seed; required for uploads)

## Installation

```bash
git clone <repository-url>
cd restaurant

cd backend
npm install
cp .env.example .env
# Edit .env with MONGO_URI, CLIENT_ORIGIN and Cloudinary values
npm run seed
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

To access from another device on the same network, open `http://172.20.10.8:5173`. Restart both Vite and the backend after changing host or environment settings.

Hosted URLs:

- Frontend: `https://restaurant-spih.onrender.com`
- Backend: `https://restaurant-backend-p6ko.onrender.com`
- Frontend API: `https://restaurant-backend-p6ko.onrender.com/api`
- Frontend Socket.IO: `https://restaurant-backend-p6ko.onrender.com`

Rebuild/redeploy the frontend after changing `VITE_API_URL` or `VITE_SOCKET_URL`.

## Environment

Backend environment variables are documented in `backend/.env.example`.
Frontend variables are documented in `frontend/.env.example`.

## Production build

```bash
cd backend && npm run start
cd frontend && npm run build
```

Serve `frontend/dist` behind HTTPS and point `VITE_API_URL`/`VITE_SOCKET_URL` at the deployed backend.

## Workflow

1. Customer browses products and creates an order.
2. Backend emits `order:new` to staff.
3. Admin accepts/rejects orders.
4. Kitchen changes status through Preparing and Ready.
5. Customer tracking and admin/kitchen views receive `order:updated` live.
