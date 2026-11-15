# QR view-only menu

The customer-facing QR menu is implemented in:

- website/src/pages/PublicMenu.tsx
- website/src/pages/PublicMenu.css

QR destination:
https://kushwah-fast-food.vercel.app/#menu-view

This URL loads only the public menu screen. It does not mount the normal ordering app, cart, checkout, order tracking, browser profile, or login flow.

Menu data is read from the existing Supabase menu_items table through the existing getMenuItems() service. Only items marked available are displayed.

When printing a QR code, encode the QR destination above. Keep the website deployment root directory set to website.
