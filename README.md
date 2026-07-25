# LinkPulse — Enterprise URL Shortener & Analytics Platform

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/Database-Neon_PostgreSQL-4169E1?logo=postgresql)](https://neon.tech/)
[![Redis](https://img.shields.io/badge/Cache-Upstash_Redis-red?logo=redis)](https://upstash.com/)

**LinkPulse** is a high-performance, production-ready URL shortener and visitor analytics platform (similar to Dub.co and Bitly) engineered with clean modular architecture, sub-millisecond Redis caching, enterprise JWT refresh token rotation, custom slug collision checking, password protection, and real-time visitor analytics visualization.

---

## 🌟 Key Features

- ⚡ **Sub-Millisecond Redirection**: Fast HTTP 302 redirects with Upstash Redis cache-first lookup.
- 🔒 **Enterprise Authentication**: HttpOnly cookie security with JWT access token + refresh token rotation and bcrypt password hashing.
- 🏷️ **Custom Branded Slugs**: Auto-generated 7-charNanoIDs with collision detection and reserved keyword protection.
- 🔐 **Password-Protected Links**: Restrict access to sensitive URLs behind a password challenge screen.
- ⏳ **Custom Expiration Dates**: Auto-expire promotional or temporary links.
- 📊 **Granular Click Analytics**: Track time-series click volume, operating systems, browsers, device types, top countries, referrers, and recent visitors.
- 📈 **Recharts Visualizations**: Interactive Area, Pie, and Bar charts in dark glassmorphism styling.
- 📱 **QR Code Generator**: Instant vector QR code rendering and PNG download for offline campaigns.
- 🛠️ **Bulk Management**: Filter, search, edit, delete, and bulk remove links with ease.

---

## 🏗️ Clean Architecture & Project Structure

```
linkpulse/
├── app/                        # Next.js 15 App Router
│   ├── (auth)/                 # Login & Signup pages
│   ├── (dashboard)/            # Authenticated Dashboard views
│   │   ├── dashboard/
│   │   │   ├── page.tsx        # Overview & Metrics
│   │   │   ├── links/page.tsx  # Links Management Table
│   │   │   ├── analytics/      # Global & Single Link Analytics
│   │   │   └── settings/page.tsx # User Profile & Security
│   ├── [shortCode]/            # High-speed Redis redirect route handler
│   ├── p/[shortCode]/          # Password challenge screen
│   ├── api/                    # RESTful Route Handlers
│   ├── layout.tsx              # Root Layout
│   └── page.tsx                # SaaS Landing Page
├── components/
│   ├── ui/                     # UI Primitives (Button, Input, Card, Modal, Badge, Toast)
│   ├── landing/                # SaaS Landing Sections
│   └── dashboard/              # Sidebar, Topbar, StatCards, LinkModal, QRModal, Charts
├── services/                   # Decoupled Business Logic Layer
│   ├── auth.service.ts
│   ├── link.service.ts
│   ├── analytics.service.ts
│   └── user.service.ts
├── lib/                        # Core Utilities & Infrastructure
│   ├── db/prisma.ts            # Prisma Client Instance
│   ├── redis/client.ts         # Redis Cache Driver (with in-memory fallback)
│   ├── auth/ (jwt, password, cookies, get-user)
│   ├── analytics/parser.ts     # UA & IP Geo Parser
│   └── utils/ (shortcode, formatters, cn)
├── validators/                 # Client & Server Zod Schemas
├── prisma/
│   ├── schema.prisma           # Prisma Database Schema
│   └── migrations/             # SQL Migrations
├── tests/                      # Vitest Suite (Shortcode, JWT, Password, Validators)
├── vitest.config.ts
├── package.json
└── README.md
```

---

## 📐 System Architecture Diagram

```mermaid
flowchart TD
    User([Client / Visitor]) -->|GET /abc123| NextMiddleware[Next.js Middleware / Route Handler]
    NextMiddleware -->|1. Check Cache| Redis[(Upstash Redis)]
    Redis -->|Cache Hit| Redirect[HTTP 302 Redirect to Original URL]
    NextMiddleware -->|2. Cache Miss| Postgres[(Neon PostgreSQL)]
    Postgres -->|Populate Cache| Redis
    Postgres -->|Async Click Track| ClicksTable[(Clicks & Analytics)]
    Redirect --> User
```

---

## 🛠️ Quick Start & Local Setup

### 1. Prerequisites
- Node.js 18+ & npm
- Git

### 2. Installation & Setup

```bash
# Clone or navigate to directory
cd linkpulse

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Generate Prisma Client
npx prisma generate

# Run database migrations / push
npx prisma db push

# Start local development server
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## ⚙️ Environment Variables Template (`.env`)

```env
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database Configuration (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@ep-sample.us-east-2.aws.neon.tech/linkpulse?sslmode=require"

# Redis Configuration (Upstash Redis)
UPSTASH_REDIS_REST_URL="https://sample-redis.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your_upstash_token_here"

# Authentication Secrets (Min 32 Chars)
JWT_ACCESS_SECRET="your-32-character-access-secret-here"
JWT_REFRESH_SECRET="your-32-character-refresh-secret-here"
```

---

## 🌐 External Services Setup

### 1. Neon PostgreSQL Setup
1. Sign up at [neon.tech](https://neon.tech).
2. Create a new project called `linkpulse`.
3. Copy the pooled PostgreSQL connection string into `DATABASE_URL`.
4. Run `npx prisma db push`.

### 2. Upstash Redis Setup
1. Sign up at [upstash.com](https://upstash.com).
2. Create a new Redis database.
3. Copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` into `.env`.

---

## 🚀 Deployment Guide (Vercel)

1. Push your repository to GitHub.
2. Import the repo on [Vercel](https://vercel.com).
3. Set the Environment Variables (`DATABASE_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `NEXT_PUBLIC_APP_URL`).
4. Click **Deploy**. Vercel will automatically build and deploy Next.js 15 routes.

---

## 🧪 Running Unit & API Tests

LinkPulse includes a complete test suite powered by **Vitest**:

```bash
# Run tests
npm test
```

Tests cover:
- Shortcode NanoID generation & reserved route checking
- Zod client/server validation schemas
- Bcrypt password hashing & comparison
- JWT token signing & verification

---

## 📡 REST API Documentation

### Authentication
- `POST /api/auth/signup` — Register a new account
- `POST /api/auth/login` — Authenticate user & receive HttpOnly cookies
- `POST /api/auth/logout` — Clear auth cookies & revoke refresh token
- `POST /api/auth/refresh` — Rotate refresh token and issue new access token
- `GET /api/auth/me` — Fetch current user profile

### Links
- `POST /api/links` — Create short link (supports custom alias, password, expiry)
- `GET /api/links` — List user's links with pagination, search, status filter
- `GET /api/links/:id` — Get link details
- `PATCH /api/links/:id` — Update link properties
- `DELETE /api/links/:id` — Delete short link
- `POST /api/links/bulk-delete` — Delete multiple selected links
- `POST /api/links/:id/verify-password` — Verify password for protected link

### Analytics & Redirects
- `GET /api/analytics/overview` — Get global user metrics
- `GET /api/analytics/:id` — Get link-specific time-series & demographic metrics
- `GET /:shortCode` — Dynamic high-speed redirect handler

---

## 🎓 Software Engineering Interview Discussion Points

When presenting LinkPulse in technical interviews, highlight:
1. **Caching Architecture**: Using Redis as a write-through / read-aside cache in front of PostgreSQL to scale redirect traffic to thousands of requests per second.
2. **Token Rotation Security**: Implementing refresh token hashes in PostgreSQL to prevent replay attacks and allow instant session revocation across devices.
3. **Clean Decoupled Architecture**: Strictly separating Route Handlers, Service Layer, Zod Validators, and UI Components so business logic can be tested in isolation.
4. **Collision Handling**: Using nano-id generation with deterministic retry loops and reserved keyword sets to ensure no internal routing conflicts occur.
