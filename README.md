# CampusBite

CampusBite is a mobile-friendly campus food ordering prototype for NIT Silchar, built for a hackathon. It connects students, restaurant owners, delivery partners and an admin in one place, from placing an order to delivering it to a hostel.

## 🔗 Live website

**[Open CampusBite](https://campus-bite-wgtv-2mnll7378-rini-s-projects1.vercel.app/)**

## How it works

1. A restaurant owner registers a restaurant.
2. The admin reviews and approves it.
3. A student picks a meal, hostel and pickup point, then places an order.
4. The restaurant accepts or declines the order and prepares it.
5. A delivery partner picks it up and marks it delivered.

## Features

### Students
- Browse approved restaurants and search by name or cuisine.
- Choose daily, weekly or monthly meal plans, with pause and cancel controls.
- Order without a subscription through Night mode and Express.
- Select one of the campus hostels or residences and a pickup point.
- View order history and order status.

### Restaurant owners
- Register a restaurant and see its approval status.
- Accept or decline incoming orders.
- Mark orders as preparing or ready.
- View orders grouped by hostel and pickup point.

### Delivery partners
- See active orders grouped into delivery batches.
- Filter by hostel and pickup point.
- Dispatch and complete orders one at a time or as a batch.

### Admin
- Approve or decline restaurant applications.
- Monitor all orders and campus-wide batches.
- View a directory of registered restaurants.

## Order status

`Pending → Accepted → Preparing → Ready → Out → Delivered`

A restaurant can also decline a pending order, which marks a simulated refund as initiated.

## Tech stack

- **Frontend:** React and Vite
- **Backend:** Node.js and Express
- **Database:** MongoDB with Mongoose
- **Security:** JWT authentication, bcrypt password hashing and role-based access
- **Hosting:** Vercel

## Current limitations

- Payments are not enabled, and refunds are simulated.
- Subscriptions are saved in the browser and do not schedule future orders.
- Advertised plan discounts are not yet applied to totals.
- Menu items are added directly in the database, as there is no menu editor yet.
- There is no route optimisation or Swiggy integration.

## Future improvements

- Menu management for restaurant owners.
- Online payments and server-side price checks.
- Automatic scheduling for meal plans.
- Delivery partner assignment and live order updates.