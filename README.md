# ست | SITT

A small Egyptian fashion brand site: Arabic-first storefront, order tracking, returns, and a community vote page. Built as a fast, light static site with serverless functions, tuned for weak mobile connections.

Live demo: https://sitt-site-eosin.vercel.app

## Features
- Arabic (RTL) storefront with English toggle: shop, shirts, tees, product pages, cart, wishlist, checkout, size guide.
- Product cards with color swatches and quick add-to-cart.
- Order tracking by order number, returns and exchange requests.
- Community vote page with a ranked score.
- Newsletter signup with one-click unsubscribe.
- Delivery limited to Cairo, Giza and Alexandria.
- Subtle fade-up motion, a sticky buy bar on mobile product pages, accessible contrast, reduced-motion support.
- Light by design: WebP images with lazy loading, no frameworks, small JS.
- Rate limiting and CORS locked to the site domain on the API.

## Stack
- Front end: plain HTML, CSS and JavaScript. Pages are generated from `pages-src/` and shared partials in `src/partials/` by `node build.mjs`.
- Back end: Vercel serverless functions in `api/`, shared logic in `lib/`.
- Data: MongoDB Atlas.
- Hosting: Vercel.

## Project layout
- `pages-src/` page templates, `src/partials/` header and footer
- `build.mjs` builds the root HTML files
- `api/` serverless endpoints, `lib/` shared code (store, mail, rate limit, CORS)
- `assets/` CSS, JS and images

## Run and deploy
```
npm install
node build.mjs        # regenerate pages
npx vercel dev        # local, needs env vars
```

## Configuration
All secrets and settings are environment variables on the host (database URI, session secret, mail credentials and so on). None are stored in this repository.

The owners dashboard and its admin API are private and are not part of this public repository.

## Notes
Prices in the demo are placeholders. Brand name, logo and artwork belong to SITT; all rights reserved.
