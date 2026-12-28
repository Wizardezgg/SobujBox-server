<div align="center">

# SobujBox — Server

**REST API backend for SobujBox, a direct farm-to-home harvest pre-order platform for Bangladesh.**

[![API Health](https://img.shields.io/badge/API_Health-sobuj--box--server.vercel.app-0EA5E9?style=for-the-badge&logo=vercel&logoColor=white)](https://sobuj-box-server.vercel.app/api/health)
[![Live Client](https://img.shields.io/badge/Live_Client-sobujbox.vercel.app-F97316?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://sobujbox.vercel.app)
[![Client Repo](https://img.shields.io/badge/Client_Repo-SobujBox--client-0F172A?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Wizardezgg/SobujBox-client)

<br />

![Express](https://img.shields.io/badge/Express-5.3-0F172A?style=flat-square&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6?style=flat-square&logo=typescript&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![BetterAuth](https://img.shields.io/badge/Auth-BetterAuth_+_JWT-0EA5E9?style=flat-square)
![SSLCommerz](https://img.shields.io/badge/Payments-SSLCommerz_Sandbox-F97316?style=flat-square)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-3.5_Flash_Lite-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)

</div>

---

## Database Schema

Uses **5 application MongoDB collections** *(plus BetterAuth's `session`, `account`, and `verification` collections)*:

| Collection | Purpose |
|---|---|
| `user` | Profiles, role (`user`, `operator`, `admin`), district, farm name, and operator verification status |
| `crops` | Admin-managed master crop catalog (unique names, 6 categories, season, `isActive`) |
| `batches` | Harvest batches with district, harvest date, total/available kg, pricing, status, and verified operator owner |
| `orders` | Pre-orders with server-computed `totalAmount`, unique `tranId`, order/payment status, and optional embedded review fields (`rating`, `reviewComment`, `reviewedAt`) |
| `payments` | SSLCommerz transaction records (`VALID`, `FAILED`, `CANCELLED`), card type, and amount |

---

## API Endpoints

### Auth & Users
- `ALL /api/auth/*` — BetterAuth handler (email/password sign-up & sign-in, Google OAuth, session, sign-out)
- `POST /api/jwt` — exchanges active BetterAuth session cookie (or session token fallback for strict cross-site browsers) for a signed Bearer JWT
- `GET /api/users/me` — read current user profile
- `PATCH /api/users/me` — update safe profile fields only (blocks `role`, `email`, and `isVerified`)

### Crops & Batches
- `GET /api/crops` — public list (supports `?active=true`)
- `POST /api/crops`, `PATCH /api/crops/:id`, `DELETE /api/crops/:id` — admin CRUD (`409` if referenced by a batch)
- `GET /api/batches` — server-side search, category/district/status filters, sorting (`price-asc`, `price-desc`, `harvest-asc`), and pagination
- `GET /api/batches/:id` — public batch details & reviews
- `GET /api/batches/operator/mine` — operator's own batches
- `POST /api/batches` — verified operator only; validates active crop
- `PATCH /api/batches/:id` — owner only; `open` batches only; keeps `cropName`/`category` locked and enforces `totalKg >= soldKg`
- `PATCH /api/batches/:id/status` — enforces `open -> dispatched -> delivered` and `open -> cancelled` (marks confirmed paid orders `refund_pending`)
- `DELETE /api/batches/:id` — owner only; blocked if confirmed orders exist

### Orders, Payments & Analytics
- `POST /api/orders` — buyer only; validates integer quantity, min order, stock, future harvest date, and calculates total server-side
- `GET /api/orders/my` — buyer's orders (optional `?status=`)
- `PATCH /api/orders/:id/review` — buyer only; delivered orders only (1–5 rating + comment)
- `GET /api/batches/:id/orders` — operator owner's buyer list and batch revenue summary
- `POST /api/payment/init` — initiates SSLCommerz Sandbox checkout (rotates `tranId` cleanly on retries)
- `POST /api/payment/success`, `/fail`, `/cancel` — SSLCommerz callbacks with scoped CORS handling for `Origin: null` / `*.sslcommerz.com`, Validation API check, idempotency guard, and atomic `findOneAndUpdate` `$inc` stock decrement (`refund_pending` fallback if sold out)
- `GET /api/payments/my` & `GET /api/payment/order/:tranId` — buyer payment history and receipt lookup
- `GET /api/operator/stats` — MongoDB aggregation (`totalBatches`, `openBatches`, `totalKgSold`, `totalRevenue`, `revenueByCrop`, `payments`)
- `GET /api/admin/stats` — platform KPIs, `revenueByCategory`, and `ordersByMonth`

### Admin & AI
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`, `GET /api/admin/batches`, `GET /api/admin/payments`
- `POST /api/ai/assistant` — Gemini (`gemini-3.5-flash-lite`) harvest assistant grounded in live DB crops and open batches
- `POST /api/ai/description` — Gemini batch description generator for verified operators

---

## Tech Stack & Packages

| Category | Packages |
|---|---|
| **Server & Routing** | `express` (`5.3.0`), `cors`, `dotenv`, `zod` |
| **Database** | `mongoose` (`9.13.6`), `mongodb` (`7.0.0`) |
| **Auth & Security** | `better-auth` (`1.7.32`), `jsonwebtoken` |
| **AI** | `@google/genai` (`3.12.0`) |
| **Tooling** | `typescript` (`7.1.2`), `tsx` |

---

## Environment Variables

Create `.env` in the project root *(never commit this file)*:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_atlas_uri
DB_NAME=sobujbox
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:5000
ALLOWED_ORIGINS=http://localhost:3000
BETTER_AUTH_SECRET=your_random_secret
BETTER_AUTH_URL=http://localhost:5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
SSLCOMMERZ_STORE_ID=your_sandbox_store_id
SSLCOMMERZ_STORE_PASS=your_sandbox_store_pass
SSLCOMMERZ_IS_LIVE=false
GEMINI_API_KEY=your_gemini_api_key
```

---

## Local Development

```bash
npm install
npm run seed   # optional: populate sample crops, users, batches, and orders
npm run dev
```

```bash
npm run build   # compile TypeScript
npm start       # run compiled server
```

---

<div align="center">
  Built for <strong>SobujBox</strong> · Deployed on <strong>Vercel</strong> (`vercel.json` + `api/index.ts`)
</div>
