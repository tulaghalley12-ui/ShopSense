# Quick Shop (Campus Convenience Store)

A full-stack campus convenience store application built with **React**, **Node.js**, **Express**, and **MongoDB / Mongoose**.

---

## Architecture Overview

```
shopsense/
├── client/                     # React 19 Frontend Application
│   ├── src/
│   │   ├── api.js              # Configurable API client with auth token management
│   │   ├── App.js              # Main application with full API integration
│   │   ├── components/         # Reusable UI components (Header, OrderTable, AdminSidebar, etc.)
│   │   ├── data.js             # Demo catalog constants & images
│   │   ├── App.test.js         # Frontend flow integration tests
│   │   └── api.test.js         # API client & session tests
│   ├── .env.example            # Client environment variable template
│   └── package.json
│
├── server/                     # Node.js & Express REST Backend
│   ├── app.js                  # Configured Express application
│   ├── index.js                # Server entry point, database connection & startup
│   ├── config/
│   │   └── db.js               # MongoDB connection lifecycle management
│   ├── models/
│   │   ├── User.js             # Mongoose User schema with bcrypt hashing
│   │   ├── Product.js          # Mongoose Product schema with numeric IDs
│   │   └── Order.js            # Mongoose Order schema with items & payment status
│   ├── routes/
│   │   ├── auth.js             # Registration, login, profile, password reset
│   │   ├── products.js         # Public listing and Admin product CRUD
│   │   ├── orders.js           # Server-side pricing derivation & order placement
│   │   └── admin.js            # Dashboard statistics & analytics
│   ├── middleware/
│   │   ├── auth.js             # JWT verification & role-based authorization
│   │   ├── validate.js         # Input validation & sanitization
│   │   └── errorHandler.js     # Centralized error handling
│   ├── scripts/
│   │   └── seed.js             # Idempotent demo catalog and user seeder
│   ├── test/                   # Comprehensive Node.js native test suite
│   ├── .env.example            # Server environment variable template
│   └── package.json
└── README.md
```

---

## Key Features & Security Design

1. **Authentication & Role-Based Authorization**
   - User registration and login with passwords securely hashed via `bcryptjs`.
   - JWT-based authentication using HTTP Bearer tokens.
   - Strict role separation: only users with `role: 'admin'` can create, modify, or delete products and manage customer orders.
   - Registration inputs are sanitized; attempts to pass `role: 'admin'` from the browser are stripped.

2. **Server-Derived Pricing & Order Integrity**
   - Order totals, subtotals, item prices, and delivery fees are **derived strictly on the server** from trusted database records.
   - Client-supplied prices, totals, or statuses are stripped and ignored.
   - Business rule enforcement: Free campus delivery on orders of Nu 500 or more; Nu 25 flat rate otherwise.
   - Atomic product stock deductions prevent over-selling.

3. **Truth in Payment Tracking**
   - In accordance with project requirements, orders are created with `paymentStatus: 'Pending'` and `orderStatus: 'Order Placed'`.
   - Payment is not falsely marked as confirmed unless verified by a real payment provider or banking app.

4. **Idempotent Database Seeding**
   - Running the seed process (`npm run seed`) upserts products by unique numeric ID, preventing duplicates regardless of how many times it is executed.
   - Automatically seeds default administrator (`admin@quickshop.bt`) and student (`karma@college.edu.bt`) accounts.

5. **No WebSockets / Socket.IO**
   - Clean, lightweight HTTP REST architecture without Socket.IO or real-time socket libraries.

---

## Getting Started & Setup Instructions

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **MongoDB**: A running local MongoDB instance (`mongodb://localhost:27017/shopsense`) or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI.

---

### 2. Configure Environment Variables

#### Backend (`server/.env`)
Copy the template file to `.env`:
```bash
cp server/.env.example server/.env
```
Edit `server/.env` with your credentials:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.vrd71mf.mongodb.net/shopsense?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here_2026
CLIENT_ORIGIN=http://localhost:3000
```
*(Note: Real `.env` files are strictly excluded in `.gitignore` and never committed to version control).*

#### Frontend (`client/.env`)
Copy the template file to `.env`:
```bash
cp client/.env.example client/.env
```
Edit `client/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### 3. Install Dependencies

#### Install server dependencies:
```bash
cd server
npm install
```

#### Install client dependencies:
```bash
cd ../client
npm install
```

---

### 4. Seed the Database

Seed the 119-item demo catalog, default admin, and student accounts:
```bash
cd server
npm run seed
```
*(Note: The server also auto-seeds on initial boot if the database is empty).*

**Default Seeded Credentials:**
- **Admin Portal**:
  - Email: `admin@quickshop.bt`
  - Password: `AdminPassword123!`
  - Role: `admin`
- **Student Account**:
  - Email: `karma@college.edu.bt`
  - Password: `StudentPassword123!`
  - Role: `customer`

---

### 5. Running the Application

Open two terminal windows:

#### Terminal 1: Backend Server
```bash
cd server
npm start
```
*The server will start on [http://localhost:5000](http://localhost:5000).*

#### Terminal 2: React Client
```bash
cd client
npm start
```
*The React app will open on [http://localhost:3000](http://localhost:3000).*

---

### 6. Running Tests

#### Backend Tests (Unit & Integration)
```bash
cd server
npm test
```
*Runs all 31 backend tests covering API validation, authentication, authorization, role enforcement, pricing logic, and routes.*

#### Frontend Tests (React Testing Library)
```bash
cd client
npm test -- --watchAll=false
```
*Runs all frontend tests covering API client, session management, catalog browsing, cart operations, login validation, and registration.*

---

## API Endpoints Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Authenticated | Get current user profile |
| `PUT` | `/api/auth/me` | Authenticated | Update user profile |
| `POST` | `/api/auth/reset-password` | Public | Password reset request |

### Products (`/api/products`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/products` | Public | List products (with filter, search, sort) |
| `GET` | `/api/products/:id` | Public | Get single product by numeric ID |
| `POST` | `/api/products` | Admin Only | Create new product |
| `PUT` | `/api/products/:id` | Admin Only | Update product details, price, or stock |
| `DELETE` | `/api/products/:id` | Admin Only | Delete product |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Public / Auth | Create order (totals derived from DB) |
| `GET` | `/api/orders` | Auth / Admin | List orders (admin sees all, customer sees own) |
| `GET` | `/api/orders/my` | Authenticated | List current user's orders |
| `GET` | `/api/orders/:id` | Auth / Owner | Get order details by orderNumber or ID |
| `PUT` | `/api/orders/:id/status` | Admin Only | Update order status or payment status |
| `DELETE` | `/api/orders/:id` | Admin Only | Delete order |

### Admin Analytics (`/api/admin`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/admin/stats` | Admin Only | Aggregate dashboard counts & revenue |
