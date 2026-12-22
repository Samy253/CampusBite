# Swiggy CampusBite — Hackathon prototype

A mobile-first campus meal ordering prototype for NIT Silchar. It includes four role-specific demo views, meal ordering, subscription controls, restaurant approval, restaurant order acceptance/decline, simulated refunds, and hostel/pickup-point batch grouping.

## Quick start (frontend demo)

The frontend is fully interactive and stores demo state in browser `localStorage`. You can run it without MongoDB:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL (normally `http://localhost:5173`). Choose a demo role from the sign-in screen or use the role selector in the top bar to switch between Student, Restaurant owner, Delivery partner and Admin.

## Run the Express + MongoDB API

1. Install MongoDB locally or create a MongoDB Atlas database.
2. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and a strong `JWT_SECRET`.
3. From the project root run:

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

API runs on `http://localhost:5000`; frontend runs on `http://localhost:5173`.

The API provides JWT authentication, role-guarded restaurant registration/approval, order creation and status updates, and batch grouping. The UI currently runs in local demo mode so the prototype can be presented without database credentials. To connect it to the API for a deployed build, wire the UI actions to the documented `/api` endpoints and add real payment-provider integration separately.

## Demo walkthrough (2–3 minutes)

1. Select **Student**. Open Meal plans, choose a meal, hostel and pickup point, then place an order. It appears as pending until the restaurant accepts it.
2. Switch to **Restaurant owner**. Open Orders and accept, decline, or progress the order. Declining labels the demo payment as refunded.
3. Switch to **Delivery partner**. Open Delivery batches, filter by hostel/pickup point, dispatch ready meals and mark them delivered.
4. Switch to **Admin**. Open Restaurant approvals and approve/decline pending registrations; then open campus-wide batches.
5. Return to Student and show My meals, Night mode and Campus Express.

## Important prototype boundaries

- No real payment is collected; refund is a simulated state transition.
- Demo role switching is intentionally passwordless. Do not use it for production authentication.
- Batch grouping is a deterministic grouping by hostel and pickup point, not live route optimisation or an actual Swiggy dispatch integration.
- Seeded vendors, users, orders and campus locations are illustrative demo data.
- No real Swiggy MCP connection is claimed. Add the official MCP capability only if access and documented tools are provided by the hackathon.
