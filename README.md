# SARVATHA - One Tap, Infinite Celebrations

The premium end-to-end platform for planning Indian functions. From finding the perfect venue to booking top-tier vendors, we make it seamless.

## Features

- **Tri-Portal System**: Strict Role-Based Access Control for Customers, Vendors, and Admins.
- **Smart Planning**: Create events, manage budgets, track RSVPs.
- **Vendor Marketplace**: Discover verified vendors, read reviews, compare prices.
- **Seamless Bookings**: Secure advance payments via Razorpay (Mock interface configured).
- **Responsive UI**: Built with Next.js 14 App Router, TailwindCSS, Shadcn UI, and Framer Motion.

## Getting Started

Follow these instructions to run the application locally.

### Prerequisites
- Node.js 18+
- npm, yarn, or pnpm
- A local or remote PostgreSQL database.

### 1. Configure the Environment
Create a `.env` file in the root directory and add the following context:

```env
# Database configuration for Prisma
DATABASE_URL="postgresql://user:password@localhost:5432/sarvatha?schema=public"

# NextAuth configuration
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your_super_secret_string" # Replace with a secure secret (e.g. run `openssl rand -base64 32`)

# Razorpay Configuration (Used for Checkout)
RAZORPAY_KEY_ID="rzp_test_mock"
RAZORPAY_KEY_SECRET="mock_secret"
```

### 2. Push Database Schema
Ensure your `DATABASE_URL` is correct before running the DB push. This command creates the necessary tables in your SQL database based on `prisma/schema.prisma`.

```bash
npx prisma db push
```

If you prefer migrations:
```bash
npx prisma migrate dev --name init
```

### 3. Generate Prisma Client
```bash
npx prisma generate
```

### 4. Run the Development Server
Install dependencies and run the server:
```bash
npm install
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

## Walkthrough

- **Register**: Navigate to Home -> Start Planning. You can select either Customer or Vendor registration.
- **Customer Flow**: After registering as a CUSTOMER, create an event, manage guest RSVPs, and explore the Vendor Marketplace to secure bookings.
- **Vendor Flow**: Register as a VENDOR to add your services packages and tracking bookings from the dashboard.
- **Admin Flow**: A user registered directly in the DB with the `ADMIN` role can access `/admin` to verify vendors and track platform health.
