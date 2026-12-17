# Aura — Curated E-Commerce Platform

Aura is a role-based, curated e-commerce web application built with **HTML5**, **Tailwind CSS**, and **Vanilla JavaScript (ES6+)**, backed by a **JSON Server** REST API.

---

## Features & User Roles

### 1. Guest User
- Browse all approved products (`isApproved: true`).
- Search products by keyword (`q`), filter by `category`, and sort by `price`.
- Register a new account or log in to an existing account.

### 2. Registered User (Buyer & Seller)
- **Buy Products:** Place orders (`POST /orders`) with quantity validation, `totalAmount` calculation, and automatic stock deduction (`PATCH /products/:id`).
- **Sell Products:** Submit new products for admin review (`POST /products` with `isApproved: false`), supporting **Base64 image file uploads** or image URLs.
- **My Products Dashboard:** View personal listed products, update stock and metadata including images (`PATCH /products/:id`).
- **Product Insights:** Monitor orders, total units sold, and total revenue per product (`GET /orders?productId=:id`).
- **My Orders:** View personal purchase history (`GET /orders?userId=:id`).

### 3. Admin
- Access a dedicated **Admin Dashboard** (`admin.html`) protected by role-based access control.
- **Storefront Browsing:** Can browse the storefront cleanly without buyer/seller clutter (`Buy Now` button is hidden for admins).
- **Users Management:** View registered users and toggle active/banned status (`PATCH /users/:id` updating `isActive`).
- **Full Product CRUD & Moderation:**
  - **Create:** Add new pre-approved products (`POST /products`) with Base64/URL image support.
  - **Read:** View all pending, rejected, and approved products.
  - **Update:** Approve/reject products (`PATCH /products/:id` updating `isApproved`) and edit full product details including stock and images.
  - **Delete:** Remove violating or outdated products (`DELETE /products/:id`).
- **Product Insights & Orders Overview:** Inspect orders per product (`GET /orders?productId=:id`) and monitor all platform orders (`GET /orders`).

---

## Running Locally

1. Start **JSON Server** on port `3000`:
   ```bash
   npx json-server db.json --port 3000
   ```
2. Open `public/index.html` using a local server (such as **VS Code Live Server**).

---

## Project Structure

- `public/index.html` — Storefront UI, responsive single-row header, and user modals (Login, Register, Order, Sell Product, My Products, Edit Product, Product Orders, My Orders).
- `public/admin.html` — Dedicated admin moderation, CRUD, and analytics dashboard.
- `scripts/config.js` — API base URL configuration (`http://localhost:3000`).
- `scripts/auth.js` — Authentication, session management, and role-based navbar rendering.
- `scripts/products.js` — Product fetching, filtering, sorting, rendering, Base64 image handling, seller "My Products" management, and product insights.
- `scripts/orders.js` — Order confirmation, `totalAmount` calculation, stock updates, pending purchase handling, and buyer order history.
- `scripts/admin.js` — Admin access guard, user moderation, full product CRUD, product insights, and orders overview.
- `scripts/main.js` — Storefront initialization and event bindings.
- `db.json` — JSON Server database containing `users`, `products`, and `orders`.

---

## API Endpoints Used

| Resource | Method | Endpoint | Purpose |
| :--- | :--- | :--- | :--- |
| **Users** | `GET` | `/users` | Fetch users for authentication & admin management |
| | `POST` | `/users` | Register a new user account |
| | `PATCH` | `/users/:id` | Toggle user `isActive` (ban/unban) |
| **Products** | `GET` | `/products?isApproved=true` | Browse approved products with search, filter, and sort |
| | `GET` | `/products` | Admin & seller product management |
| | `POST` | `/products` | Create new product (pending for users, approved for admin) |
| | `PATCH` | `/products/:id` | Update product details, `stock`, `image`, or `isApproved` |
| | `DELETE` | `/products/:id` | Delete a product (Admin) |
| **Orders** | `GET` | `/orders` | View all orders (Admin overview) |
| | `GET` | `/orders?userId=:id` | View personal order history (Buyer) |
| | `GET` | `/orders?productId=:id` | Product Insights (Seller & Admin) |
| | `POST` | `/orders` | Place a new order with `totalAmount` |