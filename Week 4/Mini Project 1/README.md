# VerveCart — MERN E-Commerce Web Application (Week 4 Mini Project 1)

A full-stack E-Commerce web application built with the **MERN** stack (MongoDB, Express.js, React.js with Vite, Node.js). Customers can browse, search, filter, and sort products, manage their persistent shopping cart, place **Cash on Delivery (COD)** orders, and track order statuses. Administrators have a dedicated **Admin Dashboard** for product inventory CRUD and order fulfillment management.

---

## Features

### Customer Experience
- **Authentication & Role Protection:** Customer registration (`POST /api/auth/register`), login (`POST /api/auth/login`), session verification (`GET /api/auth/me`), and logout. Passwords hashed with `bcryptjs` and authenticated via `JWT`.
- **Product Discovery:** Responsive product grid, featured items, category filter pills, live search by keyword, price sorting (low-to-high, high-to-low, newest), and dedicated Product Details view with live stock availability.
- **Persistent Shopping Cart:** Authenticated per-user MongoDB cart (`GET/POST/PUT/DELETE /api/cart`) with backend-calculated item line totals, subtotal, and total amount, plus strict stock quantity enforcement.
- **Checkout & Orders (Cash on Delivery):** Shipping address form validation, atomic/transactional stock deduction, automatic cart clearing upon order placement, and customer order history with expandable order details (`GET /api/orders/my-orders`, `GET /api/orders/:id`).

### Admin Dashboard
- **Store Overview:** Live counts of total products, total orders, total customers, pending orders, non-cancelled order volume, and recent orders (`/admin`).
- **Product Management:** Search products, add new products (image URL or local image upload), edit details/price/stock/category/featured flag, and delete products (`/admin/products`).
- **Order Management:** Filter by status, search by order ID or customer name/email, inspect shipping and item details, and update order status (`Pending` → `Confirmed` → `Processing` → `Shipped` → `Delivered` / `Cancelled`) (`/admin/orders`).

### Security Highlights
- Registration endpoint strictly enforces `role: 'customer'` and rejects client-supplied admin roles.
- Admin routes enforce both `authMiddleware` (valid JWT) and `adminMiddleware` (`req.user.role === 'admin'`).
- Order detail endpoint verifies ownership (`order.user === req.user._id`) or `admin` role.
- All cart subtotals and order total amounts are computed strictly on the backend from MongoDB product prices.

---

## Technologies Used

- **Frontend:** React 18, Vite, React Router DOM, Axios, Context API (`AuthContext`, `CartContext`, `ToastContext`), CSS
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`

---

## Folder Structure

```text
Week 4/
└── Mini Project 1/
    ├── backend/
    │   ├── config/
    │   │   └── db.js
    │   ├── controllers/
    │   │   ├── authController.js
    │   │   ├── cartController.js
    │   │   ├── orderController.js
    │   │   └── productController.js
    │   ├── middleware/
    │   │   ├── adminMiddleware.js
    │   │   └── authMiddleware.js
    │   ├── models/
    │   │   ├── Cart.js
    │   │   ├── Order.js
    │   │   ├── Product.js
    │   │   └── User.js
    │   ├── routes/
    │   │   ├── authRoutes.js
    │   │   ├── cartRoutes.js
    │   │   ├── orderRoutes.js
    │   │   └── productRoutes.js
    │   ├── scripts/
    │   │   ├── createAdmin.js
    │   │   └── seedProducts.js
    │   ├── .env
    │   ├── .env.example
    │   ├── .gitignore
    │   ├── package.json
    │   └── server.js
    ├── frontend/
    │   ├── public/images/products/
    │   ├── src/
    │   │   ├── components/
    │   │   ├── context/
    │   │   ├── pages/
    │   │   ├── services/
    │   │   ├── utils/
    │   │   ├── App.jsx
    │   │   ├── index.css
    │   │   └── main.jsx
    │   ├── .env
    │   ├── .env.example
    │   ├── .gitignore
    │   ├── index.html
    │   ├── package.json
    │   └── vite.config.js
    └── README.md
```

---

## Installation & Setup

### 1. MongoDB Configuration
Ensure MongoDB is running locally on `127.0.0.1:27017` (or use a MongoDB Atlas URI). This project uses a dedicated database named `ecommerceDB`.

### 2. Backend Environment Variables (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerceDB
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1h
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Environment Variables (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies
```bash
cd "Week 4/Mini Project 1/backend"
npm install

cd "../frontend"
npm install
```

### 5. Seed Sample Products
```bash
cd "Week 4/Mini Project 1/backend"
npm run seed
```
*(Pass `--reset` if you want to clear existing products before seeding: `node scripts/seedProducts.js --reset`.)*

### 6. Create Initial Admin Account
Admin accounts cannot be created through the public registration form. Use the server-side script:

```bash
cd "Week 4/Mini Project 1/backend"
npm run create-admin
```
Default credentials created by `createAdmin.js` (if no arguments or env vars are passed):
- **Email:** `admin@vervecart.com`
- **Password:** `Admin@12345`

You can also specify custom credentials:
```bash
node scripts/createAdmin.js "Store Admin" "admin@example.com" "StrongPass123!"
```

---

## Running the Application

Start the **Backend** (runs on `http://localhost:5000`):
```bash
cd "Week 4/Mini Project 1/backend"
npm run dev
```

Start the **Frontend** (runs on `http://localhost:5173`):
```bash
cd "Week 4/Mini Project 1/frontend"
npm run dev
```

---

## API Endpoint Documentation

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| POST | `/api/auth/login` | Public | Authenticate user and return JWT + safe user data |
| GET | `/api/auth/me` | Protected | Get currently authenticated user profile |
| POST | `/api/auth/logout` | Protected | Confirm logout |

### Products (`/api/products`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List products (`?search=&category=&sort=&featured=`) |
| GET | `/api/products/:id` | Public | Get single product details |
| POST | `/api/products` | Admin | Create a new product |
| PUT | `/api/products/:id` | Admin | Update product details/price/stock |
| DELETE | `/api/products/:id` | Admin | Delete product and clean up cart references |

### Shopping Cart (`/api/cart`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/cart` | Protected | Get current user's cart with backend-calculated totals |
| POST | `/api/cart` | Protected | Add product (`{ productId, quantity }`) with stock validation |
| PUT | `/api/cart/:productId` | Protected | Update item quantity (`{ quantity }`) |
| DELETE | `/api/cart/:productId` | Protected | Remove item from cart |
| DELETE | `/api/cart` | Protected | Clear all items in cart |

### Orders (`/api/orders`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/orders` | Protected | Place COD order from cart, deduct stock, clear cart |
| GET | `/api/orders/my-orders` | Protected | Get logged-in user's order history |
| GET | `/api/orders/:id` | Owner / Admin | Get order details (rejects other customers with 403) |
| GET | `/api/orders` | Admin | List all orders (`?status=&search=`) |
| GET | `/api/orders/admin/stats` | Admin | Get dashboard totals and recent orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |

---

## Workflows & Testing

### Customer Workflow
1. Browse featured products on `/` or search/filter/sort on `/products`.
2. Click **Register** (`/register`) to create a customer account.
3. Open a product (`/products/:id`), choose quantity, and click **Add to Cart**.
4. Open `/cart` to adjust quantities or remove items; verify totals update automatically.
5. Click **Proceed to Checkout** (`/checkout`), fill in shipping details, confirm **Cash on Delivery (COD)**, and place the order.
6. View the new order and its status on **My Orders** (`/my-orders`).

### Admin Workflow
1. Log in at `/login` using the admin account created by `npm run create-admin`.
2. Navigate to `/admin` to view store totals and recent orders.
3. Open `/admin/products` to create, edit, restock, or delete products.
4. Open `/admin/orders` to inspect shipping addresses and update order status (e.g., `Pending` → `Confirmed` → `Shipped`).
