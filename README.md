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
