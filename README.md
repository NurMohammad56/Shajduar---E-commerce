# Shajduar — Full-Stack Jewellery E-commerce

A MERN implementation of the Shajduar design spec: **Node.js + Express + MongoDB (Mongoose) + Nodemailer**
on the backend, **React (Vite) + Tailwind CSS** on the frontend.

## Structure

```
shajduar/
├── backend/     Express API, MongoDB models, JWT auth, Nodemailer
└── frontend/    React app (Vite), Tailwind design tokens from the spec
```

## Quick start

### 1. MongoDB
Run MongoDB locally (`mongod`) or point `MONGO_URI` at Atlas / any hosted instance.

### 2. Backend
```bash
cd backend
cp .env.example .env      # fill in MONGO_URI, JWT_SECRET, SMTP_* credentials
npm install
npm run seed               # loads categories, attributes, sample products, admin user
npm run dev                 # http://localhost:5000
```
Seeded admin login: **phone `01700000000`, password `Admin@12345`**.

### 3. Frontend
```bash
cd frontend
cp .env.example .env       # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

Storefront: `http://localhost:5173`
Admin dashboard: `http://localhost:5173/admin` (redirects to `/admin/login` if not authenticated)

## What's implemented

**Backend**
- Mongoose models matching the spec's data model: `Category` (self-referencing tree), `Attribute`
  (material/occasion/karat), `Product` (embedded variants + media), `User` (bcrypt, addresses, wishlist),
  `Order`, `Setting` (editable pricing config)
- JWT auth (register/login/me/forgot-password/reset-password), role-gated admin routes
- Server-authoritative pricing (`utils/pricing.js`) — subtotal, zone-based shipping, free-delivery
  threshold, COD handling fee — computed identically at cart-quote time and at order-creation time
- Transactional checkout (`POST /api/orders`) that validates stock, decrements variant inventory, and
  is atomic via a Mongo session/transaction
- Nodemailer order-confirmation + admin-notification emails (HTML template in `utils/mailer.js`)
- Multer image upload endpoint for the admin product panel (swap for S3/Cloudinary in production —
  see comment in `routes/upload.js`)
- Payment gateway integration is stubbed (`POST /api/orders/:id/pay-webhook`) — wire real bKash/Nagad/
  SSLCOMMERZ callbacks there; Cash on Delivery works end-to-end today with no gateway needed

**Frontend**
- Tailwind config carries the exact design tokens from the spec (colors, type scale, radii, shadows)
- Data-driven header/mega-menu/filters — pulled from `/api/categories` and `/api/attributes`, so a new
  category (e.g. "Bags") needs zero template changes
- Screens: Home, Category listing (with filters/sort), Product detail, Cart + Checkout (live server
  pricing quote), Order confirmation, Search, Wishlist (guest localStorage → merges into account on
  login), Account (orders/addresses/profile), Login/Register, Brand Story
- Admin: dashboard with stat cards, product table, "add product" panel, orders panel, categories panel,
  gated by `RequireAdmin`
- Cart persists to `localStorage`; totals are always re-quoted from the server (`POST /api/cart/quote`)
  rather than computed client-side, so price/stock can never drift from the source of truth

## Not included (flagged, not faked)
- Real payment gateway credentials/flows (bKash/Nagad/SSLCOMMERZ) — stubbed with a webhook endpoint
- SMS/courier API integration (Pathao/Steadfast/RedX) — `Order.tracking` fields are ready to populate
- Product photography — `ImageSlot` renders labeled placeholders until real image URLs are set on
  `Product.media`
- Automated tests
