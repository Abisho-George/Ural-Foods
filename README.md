# 🫙 URAL FOODS — Homemade Non-Veg Pickles

A 3-page showcase website for **URAL FOODS**, a traditional homemade non-veg pickle
business run by a group of moms.

## Pages

| Page | File | Theme |
| --- | --- | --- |
| **Home** | `index.html` | Premium e-commerce showcase — 8 pickle varieties with bilingual (Tamil + English) cards, features, process, testimonials, delivery details |
| **About** | `about.html` | Long, personal story of the moms behind the brand — chapters, kitchen-album gallery, timeline, values |
| **Order Now** | `order.html` | Contact page — phone, email, socials and an order form that opens a pre-filled WhatsApp message. Warm spice theme (no ocean animation, by design) |

## 🌊 The Ocean Animation (Home & About)

The background is a living, canvas-rendered sea (`js/ocean.js`). Scrolling the page
descends toward the sea floor:

- **Surface** — god rays, caustic light shimmer, bright water
- **Mid-water** — 6 species of fish, schooling fish, jellyfish that glow in the deep, a passing whale silhouette, rising bubbles
- **Deep** — marine snow, darkening water, a depth gauge on the right edge tracks your descent (0 → 120 m)
- **Sea floor** (end of the page) — sand dunes, rocks, glowing corals, swaying kelp, starfish, a scuttling crab and an anglerfish with a pulsing lure

Everything runs behind the content; text sits on frosted-glass cards so readability
is never affected. `prefers-reduced-motion` is respected.

## 🔍 SEO / AEO / GEO

The site ships search-, answer- and AI-engine ready:

- **Meta & social**: unique titles/descriptions per page, canonical URLs, Open Graph +
  Twitter cards with a branded 1200×630 share image (`assets/og-image.png`), geo tags,
  theme colour, web manifest.
- **Structured data (JSON-LD)**: `Organization`, `WebSite`, an `ItemList` of all 8
  products with INR offers, `FAQPage` (matches the visible FAQ on the home page),
  `AboutPage`, `ContactPage` and `BreadcrumbList`.
- **AEO**: a visible FAQ section on the home page mirrored 1:1 in `FAQPage` schema, so
  answer engines can quote it directly.
- **GEO**: `llms.txt` gives AI crawlers a clean, factual summary of the brand, products,
  prices and contact details.
- **Crawling**: `robots.txt` (all crawlers welcome) + `sitemap.xml`, plus a themed
  `404.html`.

> **Important:** the placeholder domain `https://www.uralfoods.in` is used in canonicals,
> OG tags, JSON-LD, `sitemap.xml`, `robots.txt` and `llms.txt`. When you have the real
> domain, search-and-replace it across those files. After deploying, submit
> `sitemap.xml` in Google Search Console.

## 🎨 Logo

The brand logo (mortar & pestle) lives in `assets/`:
`logo.svg` (full lockup), `logo-mark.svg` (icon only — used in the navbar and favicon),
`logo.png` (1000×1000) and `og-image.png` (social share card). The SVGs are vector
recreations of the original logo — you can replace `logo.png` with your original PNG
export any time for a pixel-perfect match.

## ✏️ Things to customise (search & replace)

These are placeholders — update them with the real details:

1. **Phone / WhatsApp number** — `+91 98765 43210` appears in `index.html`,
   `about.html`, `order.html`, and the `WHATSAPP` constant at the top of the
   order-form section in `js/main.js` (digits only: `919876543210`).
2. **Email** — `hello@uralfoods.in` in all three pages.
3. **Social links** — `instagram.com/uralfoods`, `facebook.com/uralfoods`,
   `youtube.com/@uralfoods` in all three pages.
4. **Prices & products** — edit the `PRODUCTS` array at the top of `js/main.js`
   (names, Tamil text, descriptions, prices, spice levels, jar colours).
5. **Photos** — the About-page gallery and story images are hand-drawn SVG
   illustrations acting as placeholders. Replace any `<svg>` inside a
   `.polaroid` / `.story-media` with a real `<img>` of the moms at work.
6. **Story copy** — the About-page story is written as warm placeholder copy;
   adjust names and details to match the real family story.

## Running locally

It's a static site — no build step. Either open `index.html` directly, or:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

Deploys as-is to GitHub Pages, Netlify, Vercel, etc.
