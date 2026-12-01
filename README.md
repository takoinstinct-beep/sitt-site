# ست | SITT — site source

Full source of the SITT brand site (store + vote) deployed on Vercel.

- Live: https://sitt-site-eosin.vercel.app
- Deploy: `npx vercel deploy --prod --yes --scope abdotako2-tests-projects` (token via env)
- Static front pages + Vercel serverless functions in `api/` (MongoDB Atlas via `lib/store.js`), images in `assets/img/` (WebP served with .jpg names via vercel.json headers), admin under `o/` (hidden, noindex).
- Secrets: env vars on Vercel only (SESSION_SECRET, MONGODB_URI, ADMIN_SETUP_KEY, ...). Never commit secrets.

## Editing pages
Pages are built from `pages-src/*.html` + shared partials in `src/partials/` (header, footer).
Edit templates, then run `node build.mjs` to regenerate the root HTML files, then deploy.
og/Twitter meta tags live in each template's <head>; share image: assets/img/og.png (1200x630).
