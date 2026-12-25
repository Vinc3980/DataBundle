# DataGhana - Mobile Data Bundle Reseller

A professional e-commerce website for reselling mobile data bundles in Ghana. Customers select a network, choose a bundle, pay via Mobile Money, and receive their data instantly.

## Tech Stack

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui
- **Backend:** Next.js API Routes
- **Database:** SQLite (development) / PostgreSQL (production) + Prisma
- **Payments:** Paystack (Mobile Money - MTN MoMo, Telecel Cash, AirtelTigo Money)
- **Icons:** lucide-react

## Features

### Customer
- Select network (MTN / Telecel / AirtelTigo)
- Browse bundle sizes with pricing
- Enter recipient phone number
- Pay via Mobile Money
- Real-time order status tracking
- WhatsApp support button

### Admin
- Dashboard with today's orders, revenue, and profit
- Pricing management (CRUD for bundles with margin calculator)
- Order queue with manual fulfillment
- Wallet balance tracker with top-up history

## Setup Instructions

### Prerequisites

- Node.js 18+
- Paystack account (for payments)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` - SQLite file path (default: `file:./dev.db`) or PostgreSQL connection string for production
- `NEXTAUTH_SECRET` - Random secret for session encryption
- `PAYSTACK_SECRET_KEY` - Paystack secret key
- `PAYSTACK_PUBLIC_KEY` - Paystack public key
- `NEXT_PUBLIC_WHATSAPP_NUMBER` - Support WhatsApp number (without +)

### 3. Set Up Database

```bash
# Push schema to database
npm run db:push

# Seed with sample data (3 networks, 24 bundles)
npm run db:seed
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 5. Admin Access

- Go to `/admin/login`
- Phone: `0240000000`
- Password: `admin123`

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push Prisma schema to database
npm run db:seed      # Seed database with sample data
npm run db:studio    # Open Prisma Studio
npm run db:generate  # Generate Prisma client
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── orders/          # Order CRUD
│   │   ├── networks/        # Network & bundle listing
│   │   ├── payments/        # Paystack integration
│   │   └── admin/           # Admin API routes
│   ├── admin/               # Admin pages
│   ├── order/[id]/          # Order status page
│   └── page.tsx             # Customer checkout
├── components/
│   ├── checkout/            # Checkout flow components
│   ├── admin/               # Admin components
│   ├── layout/              # Header, Footer, WhatsApp
│   └── ui/                  # shadcn/ui components
└── lib/
    ├── prisma.ts            # Prisma client
    ├── paystack.ts          # Paystack integration
    ├── fulfillment.ts       # Order fulfillment logic
    └── validations.ts       # Zod schemas
```

## Fulfillment Architecture

The `fulfillOrder()` function in `src/lib/fulfillment.ts` is designed as a standalone service. Currently it manually marks orders as fulfilled, but it's structured to be easily swapped for an automated aggregator API call:

```typescript
// Current: Manual fulfillment
await prisma.order.update({
  where: { id: orderId },
  data: { status: "FULFILLED", fulfilledAt: new Date() },
});

// Future: Automated API call
await aggregatorClient.purchaseData(phone, dataSize, network);
```

## Deployment

1. Set up a PostgreSQL database (e.g., Supabase, Neon, or Railway)
2. Update `DATABASE_URL` in your production environment to the PostgreSQL connection string
3. Update `prisma/schema.prisma` to use `provider = "postgresql"` and regenerate the client
4. Run `npx prisma db push` to apply the schema
5. Deploy to Vercel, Netlify, or your preferred platform
6. Configure Paystack webhook URL: `https://yourdomain.com/api/payments/webhook`

## License

MIT
