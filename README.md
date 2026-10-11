<<<<<<< HEAD
# Kushwah Fast Food V3

Customer-facing pickup ordering website built with Vite + React + TypeScript.

## Current architecture

- No Firebase Authentication
- No Supabase Auth
- No OTP / phone verification
- A random browser ID is generated once and stored in `localStorage`
- Customer name + phone are remembered in that browser
- Menu is loaded from Supabase
- Orders and order items are stored in Supabase
- Order status is read from Supabase
- Supabase Realtime updates the active order when the restaurant changes status
- Order history is loaded by the browser ID
- Cart remains in localStorage

## Important browser-ID limitation

Browser ID is a convenience identifier, not secure authentication. Clearing site data, using incognito, or using another browser/device creates a different ID.

For a public production deployment, do not use a broad public SELECT policy for orders containing customer data. Replace it with a secure server-side/RPC or authenticated design. `SUPABASE_SETUP.sql` is an MVP setup.

## Environment

Copy `.env.example` to `.env.local` and fill:

```env
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

Do not commit `.env.local`.

## Run

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Supabase

Run `SUPABASE_SETUP.sql` in the Supabase SQL Editor after checking your existing schema. The project expects:

- `menu_items`
- `categories`
- `orders`
- `order_items`
- `restaurant_settings`

The order table needs `browser_id`.
=======
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
>>>>>>> 99b83109e0f48523893ad12e2ef21eba5a2e539b
