# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/JS on GitHub Pages (repo JosuuPk/demo). One folder per business; the impeccable versions live in `<negocio>/v2/` and reuse the original folder's images and menu data. Originals stay untouched.

## Users

Shaply makes demo websites for local businesses in Lechería, Puerto La Cruz and Barcelona (Anzoátegui, Venezuela). Two audiences:
- The owner, who gets a call and a link and decides whether to pay for the site.
- The owner's customers, who arrive on a phone from Instagram, Linktree or Google Maps and decide whether to book or visit.

## Product Purpose

Each demo turns a business that only has Instagram (and maybe a PDF menu) into a site where a customer can see the offer with prices in USD and Bs at the BCV rate and act on it through the business's own WhatsApp. Success means the owner signs, and then the metrics (GA4, UTM links, Looker Studio) show real bookings and visits.

## Positioning

The site works in their language: prices in $ and Bs updated daily, and a ready-to-send WhatsApp message that already carries what the business needs (date, people, occasion, dishes). Shaply reports monthly what the site brought in.

## Operating Context

### Hera Restaurante (Marina Américo Vespucio, Lechería)
- Elegant Mediterranean restaurant and cocktail bar, with karaoke nights.
- Main job: table reservations, celebrations and events.
- WhatsApp +58 424-8785965.
- Hours: Mon–Thu 3–11pm, Fri–Sat 12:30pm–2am, Sun 12:30–9:30pm.
- Pet friendly, parking.

### Smooth Lechería (Coffee Bar & Bistro, C.C. La Cascada)
- Fast/casual food.
- Main job, confirmed by the user on 2026-12-08: booking private parties, corporate events and company dinners, and inviting people to come and eat there.
- Delivery: PENDIENTE, not seen on their Instagram, to be confirmed with them. Do not offer it.
- WhatsApp 0424-8688117. Hours Mon–Sat 8am–8pm.

## Capabilities and Constraints

- Menus are in `menu.js` per business.
- BCV rate comes from ve.dolarapi.com and is cached.
- Actions go out as `wa.me` links.
- GA4 `track()` hooks are in place.
- Pages are marked noindex while they are demos.

## Brand Commitments

- The palette is taken from each business's real venue, from the photos and videos the user provides.
- The footer is signed by Shaply (WhatsApp +58 412-1881538).

## Evidence on Hand

- Hera: real photos in `hera-restaurante/img/` (cordero, pollo, salon, karaoke-1…6, logo).
- AI images: `ia-*.webp` and `patron.webp` are illustrative and must be labeled as such.
- Smooth: real photos in `smooth-lecheria/img/`.
- There are no reviews, testimonials or customer figures, and none may be invented. Missing data is marked PENDIENTE.

## Product Principles

1. The customer acts in one tap, through the business's own WhatsApp.
2. Real over invented: real photos, real prices, nothing fake; illustrative images say so.
3. Prices are always in both $ and Bs.
4. Mobile first: customers arrive from Instagram on a phone.
5. Each demo looks like that venue, not like a template.
