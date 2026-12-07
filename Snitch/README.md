# Snitch

Snitch is a full-stack e-commerce application with separate buyer and seller experiences. Buyers can browse products, manage a cart and wishlist, place and track orders, and review purchases. Sellers can manage their catalog, variants, inventory, categories, and order fulfillment.

This project lives in the `Snitch/` subdirectory of the larger `Cohort 2.0` Git workspace. Commands in this README are run from the `Snitch/` project directory unless stated otherwise.

## Features

- Buyer and seller accounts, including email/contact sign-in and Google OAuth
- Product catalog with categories, variants, pricing, stock, and image uploads
- Cart, wishlist, saved addresses, checkout, and order history
- Cash on Delivery, Razorpay, and Cashfree payment flows
- Seller inventory and catalog management, order fulfillment, and reviews
- Product reviews with ratings and helpful votes

## Tech stack

- **Frontend:** React, Vite, Redux Toolkit, React Router, Tailwind CSS
- **Backend:** Node.js, Express 5, MongoDB with Mongoose
- **Integrations:** Redis, Google OAuth, ImageKit, Razorpay, Cashfree
- **Deployment:** Vercel frontend configuration with an API rewrite to the configured Render backend

## Project structure

```text
Cohort 2.0/                  # Git workspace root
└── Snitch/                  # This application
    ├── Backend/
    │   ├── server.js
    │   └── src/
    │       ├── config/      # Database, Redis, and environment configuration
    │       ├── controllers/ # Request handlers
    │       ├── dao/         # Data access helpers
    │       ├── middlewares/ # Authentication, upload, and validation
    │       ├── models/      # Mongoose models and schemas
    │       ├── routes/      # API route definitions
    │       ├── services/    # Payment and image-storage integrations
    │       └── validators/  # Request validation rules
    └── Frontend/
        ├── src/
        │   ├── app/         # Application setup, routes, and Redux store
        │   └── features/    # Feature pages, components, hooks, API clients, and state
        └── vercel.json      # Frontend Vercel rewrites
```

## Prerequisites

- Node.js (use a current LTS release) and npm
- MongoDB
- Redis
- Credentials for Google OAuth, ImageKit, and the payment gateways you intend to use

The backend validates its required environment variables at startup. Configure all required entries in `Backend/.env`, including integration credentials, even when you are not actively testing every integration.

## Local development

### 1. Configure the backend

Copy `Backend/.env.example` to `Backend/.env` and fill in the values for your local databases and integrations. Do not commit `.env` or paste secret values into source files.

In PowerShell:

```powershell
Copy-Item Backend/.env.example Backend/.env
```

In a shell with `cp`:

```sh
cp Backend/.env.example Backend/.env
```

### 2. Install dependencies and start the backend

```sh
cd Backend
npm install
npm run dev
```

The backend listens on port `3000` by default. Set `PORT` in `Backend/.env` to use another port.

### 3. Install dependencies and start the frontend

Open a second terminal in the `Snitch/` project directory:

```sh
cd Frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). During development, Vite proxies `/api` requests to `http://localhost:3000`. The backend health endpoint is `http://localhost:3000/api/health`.

## Environment variables

Start with [`Backend/.env.example`](./Backend/.env.example). The backend currently requires these variables:

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `IMAGEKIT_PRIVATE_KEY` | ImageKit server-side upload credentials |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD` | Redis connection settings |
| `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY` | Cashfree payment credentials |
| `RAZORPAY_KEY_ID`, `RAZORPAY_SECRET` | Razorpay payment credentials |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook secret; required by the current backend configuration |
| `NODE_ENV` | Runtime mode: `DEVELOPMENT` or `PRODUCTION` |

Additional settings:

- `PORT` is optional and defaults to `3000`.
- `CLIENT_URL` is required in production and should be the frontend origin without a trailing slash. It is used for frontend redirects and cross-origin requests. Development uses `http://localhost:5173`.
- `CASHFREE_ENV` is optional and defaults to `SANDBOX`.
- The frontend optionally reads `VITE_CASHFREE_ENV` (`sandbox` by default) to select the Cashfree checkout environment. Set it in `Frontend/.env` when needed.

Use test credentials and sandbox environments when developing payment flows. Keep real credentials private and configure production values through the deployment platform's environment settings.

### Google OAuth callback

Add the callback URL to the authorized redirect URIs in your Google OAuth client:

- Local development: `http://localhost:5173/api/auth/google/callback`
- Production: `${CLIENT_URL}/api/auth/google/callback`

The local Vite server proxies this API path to the backend. In production, `CLIENT_URL` is the frontend origin, and the frontend deployment must route `/api/*` requests to the backend.

## Available scripts

Run these commands from the corresponding directory:

| Directory | Command | Description |
| --- | --- | --- |
| `Backend` | `npm run dev` | Start in watch mode via `npx nodemon` (Nodemon is not a local dependency) |
| `Backend` | `npm start` | Start the API server |
| `Frontend` | `npm run dev` | Start the Vite development server |
| `Frontend` | `npm run build` | Create a production frontend build |
| `Frontend` | `npm run preview` | Preview the production frontend build |
| `Frontend` | `npm run lint` | Run ESLint |

The backend package does not currently have an automated test suite configured.

## API overview

All API routes are under `/api`:

| Area | Base path |
| --- | --- |
| Authentication | `/api/auth` |
| Products and variants | `/api/products` |
| Categories | `/api/category` |
| Cart | `/api/cart` |
| Wishlist | `/api/wishlist` |
| Addresses | `/api/addresses` |
| Orders | `/api/orders` |
| Payments | `/api/payments` |
| Reviews | `/api/reviews` |
| Health check | `/api/health` |

## Deployment

The only deployment configuration in this project is [`Frontend/vercel.json`](./Frontend/vercel.json). It configures the frontend deployment: `/api/*` requests are rewritten to `https://snitch-clothes.onrender.com/api/*`, and other paths fall back to the frontend application. There is no root-level Vercel configuration or backend deployment manifest in `Snitch/`; the backend must be deployed separately. If you deploy it at a different address, update the API rewrite in `Frontend/vercel.json`.

Set the backend environment variables on the backend host, including `NODE_ENV=PRODUCTION` and `CLIENT_URL` set to the frontend origin. Register `${CLIENT_URL}/api/auth/google/callback` as the Google OAuth redirect URI, and configure payment-provider credentials and return URLs in their dashboards.
