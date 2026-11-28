# HEKAYH · حكاية — Every Dish Tells a Story

An original rebuild of the restaurant website shown in reel 26 of the
[Umair Web app developer](https://facebook.com/people/Umair-Web-app-developer/61594260820504/)
Facebook page (cover frame only — the reel itself was not watchable behind
Facebook's login wall, so the design is an original interpretation of the
cover frame: a restaurant site named "HEKAYH" with a dish visual).

**No code, images, or assets were copied from anyone.** All code, copy, and
SVG illustrations were written for this project.

## What it does

- **Bilingual AR/EN** (full RTL Arabic) with a language toggle; language,
  cart, and reservations persist in `localStorage`.
- **Hero** with a hand-drawn SVG tagine (animated steam) and the headline
  "Every dish tells a story."
- **Our Story** — the fictional history of HEKAYH since 1987, with count-up
  stats (Est. 1987, 42 family recipes, 3 generations).
- **Menu** — 14 dishes in 4 categories (Starters, Mains, Desserts, Drinks)
  with prices in USD, vegetarian / spicy / chef's-pick tags, category tabs,
  and working "Add" buttons.
- **Signature Dishes** — 4 dishes, each with its own SVG illustration and a
  short story plus an expandable "Read the story" full tale.
- **Reservations** — name, phone, date (min today), 10 time slots, guests
  1–12, inline validation, demo reference code (HK-XXXXXX), saved list with
  cancel buttons.
- **Order drawer** — slide-in cart with quantity +/−, remove, subtotal, and a
  demo checkout (name, phone, pickup/delivery) that shows a demo order
  confirmation with an order number. No payment, no real transaction.
- **Footer** — hours, demo location, contact, and a demo-data note.

## Demo labeling

All dishes, prices, stories, hours, and the address are fictional demo
content. Checkout and reservations are clearly labeled as demos; nothing is
really ordered or booked.

## Stack

React 19 + TypeScript + Vite + Tailwind v4, `@phosphor-icons/react`.
Fonts: Playfair Display, Manrope, Amiri (Google Fonts).

## Build

```bash
npm run build   # tsc + vite
```

Verified: build passes, `dist/index.html` exists, EN/AR locales have exact
leaf-key parity (138/138), and `grep -r '{{' dist/assets/*.js` returns
0 matches.
