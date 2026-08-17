# Foodnest — Online Restaurant Ordering & Table Management System

A full-stack web app built for SE-322 (Software Engineering Web Application Lab).
Customers can browse the digital menu, place orders, track order status, book a
table, and view order history. Admins get a dashboard with daily orders/revenue,
menu CRUD, order status management, and the full reservation list.

**Stack:** React (Vite + Bootstrap) · Express (Node.js) · MySQL

---

## 1. Project Structure

```
foodnest/
├── database/
│   └── schema.sql          # tables + sample menu data
├── backend/                # Express API
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/auth.js
│   ├── routes/
│   ├── server.js
│   └── seedAdmin.js        # creates the default admin login
└── frontend/                # React app
    └── src/
        ├── api/axios.js
        ├── context/         # Auth + Cart state
        ├── components/
        └── pages/
```

## 2. Prerequisites

- Node.js (v18+ recommended)
- MySQL (via XAMPP or a standalone MySQL server)

## 3. Database Setup

1. Start MySQL (e.g. through XAMPP's control panel).
2. Import the schema:
   ```
   mysql -u root -p < database/schema.sql
   ```
   Or open phpMyAdmin → Import → select `database/schema.sql`.

This creates the `foodnest_db` database with all tables and a few sample
menu items already inserted.

## 4. Backend Setup

```
cd backend
npm install
cp .env.example .env
```

Open `.env` and set your MySQL credentials (`DB_USER`, `DB_PASSWORD`, etc.)
if they differ from the defaults.

Create the default admin account:
```
npm run seed:admin
```
This logs the admin credentials to the console:
`admin@foodnest.com` / `Admin@123`

Start the server:
```
npm run dev
```
The API runs on `http://localhost:5000`.

## 5. Frontend Setup

```
cd frontend
npm install
npm run dev
```
The app runs on `http://localhost:5173`.

> The frontend is pre-configured to call the API at `http://localhost:5000/api`
> (see `src/api/axios.js`). Change this if your backend runs on a different port.

## 6. Using the App

- **Customer:** Register a new account → browse `/menu` → add items to cart →
  place an order → track it live under **My Orders**. Book a table under
  **Reserve a Table**.
- **Admin:** Log in with the seeded admin account → **Admin Dashboard** shows
  today's orders/revenue → **Manage Menu** for CRUD → **Manage Orders** to move
  orders through Pending → Preparing → Delivered → **All Reservations** for the
  full booking list.

## 7. Features Checklist (maps to project guidelines)

- [x] Frontend + Backend + Database, properly connected
- [x] Full CRUD (menu items — Create/Read/Update/Delete)
- [x] Registration/Login with JWT auth, role-based access (customer/admin)
- [x] Data stored & retrieved dynamically (no static content)
- [x] Input validation on both frontend forms and backend routes (express checks + DB constraints)
- [x] Runs locally via XAMPP/MySQL + Node

## 8. Notes for the Report

- **Database Design:** see `database/schema.sql` for the full schema (users,
  menu_categories, menu_items, orders, order_items, reservations) — use this
  to draw your ER diagram.
- **Authentication:** `backend/controllers/authController.js` (bcrypt hashing +
  JWT) and `backend/middleware/auth.js` (token verification + role guard).
- **CRUD feature:** `backend/controllers/menuController.js` +
  `frontend/src/pages/AdminMenuManage.jsx`.
- **Order tracking feature:** `backend/controllers/orderController.js` +
  `frontend/src/pages/OrderTracking.jsx` (polls every 8s for status changes).
