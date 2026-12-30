# Restaurant Backend

Production-oriented Express/Mongoose API with Socket.IO, Cloudinary uploads and COD orders.

## Setup

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

Set `MONGO_URI`, `CLIENT_ORIGIN`, and Cloudinary credentials in `.env`. MongoDB Atlas and Cloudinary are external services.

For Render:

1. In MongoDB Atlas, open **Network Access** and allow Render's outbound access. Atlas IP access lists cannot use a single stable Render IP for all instances; use `0.0.0.0/0` only when appropriate for the project, or use a Render static outbound IP option.
2. In Render, set `MONGO_URI` to the Atlas connection string and `CLIENT_ORIGIN` to the hosted frontend URL.
3. Redeploy the service after updating Network Access or environment variables.

## REST

- `GET/POST /api/categories`, `PUT/DELETE /api/categories/:id`
- `GET /api/products`, `GET /api/products/:id`, `GET/POST /api/products`, `PUT/DELETE /api/products/:id`
- `POST/GET /api/orders`, `GET /api/orders/:id`
- `PATCH /api/orders/:id/status`
- `GET /api/dashboard/stats`
- `POST /api/upload` (multipart field `image`)

All endpoints are public. Admin manages catalog and accepts/rejects; kitchen prepares/ready/completes.

Create orders with `{ items:[{product,quantity}], customerName, customerPhone, tableNumber, customerNote?, paymentMethod:"COD" }`. Order items persist name and price snapshots.

Status transitions: `Pending -> Accepted -> Preparing -> Ready -> Completed`; admin may reject from Pending/Accepted/Preparing. Rejected requires `rejectionReason`.

## Socket.IO

Clients connect directly; customers may emit `order:join` with an order ID. Staff automatically join `staff`. Server emits `order:new` to staff and `order:updated` to staff plus `order-{id}`.

## Validation

```bash
npm test
npm run seed
npm start
```
