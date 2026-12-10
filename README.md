# Kayibue Herbal and Alternative Hospital — Official Website

Static, responsive website for **Kayibue Herbal and Alternative Hospital**, Abossey Okai, Accra, Ghana.
*Healing the Nations — Your Health, Our Priority!*

Built with HTML5, CSS3, Bootstrap 5, Bootstrap Icons and vanilla JavaScript. No server, database or framework is needed, so it runs on **GitHub Pages** for free, with or without a custom domain.

> **Before launch:** work through [`docs/OWNER-CHECKLIST.md`](docs/OWNER-CHECKLIST.md). Open any page with `?verify` on the end of the address (for example `index.html?verify`) to see every item that still needs the owner's confirmation outlined in red.

---

## 1. What's included

| Page | File |
|---|---|
| Home | `index.html` |
| About Us | `about.html` |
| Services | `services.html` |
| Treatments & Wellness | `treatments.html` |
| Herbal Products (loaded from `data/products.json`) | `products.html` |
| Book an Appointment | `appointment.html` |
| Contact & Directions | `contact.html` |
| Privacy Notice | `privacy.html` |
| Health Blog + 3 articles | `blog/` |
| Not-found page | `404.html` |

Features: sticky header, mobile menu, appointment enquiry form with validation and honest success/error messages, click-to-call, WhatsApp, Google Maps embed and directions, product catalogue, FAQ accordion, back-to-top button, privacy notice, scroll animations (switched off for visitors who prefer reduced motion), SEO metadata, Open Graph images, structured data, sitemap and robots.txt.

## 2. Project structure

```
kayibue-hospital/
├── index.html, about.html, services.html, treatments.html,
│   products.html, appointment.html, contact.html, privacy.html, 404.html
├── blog/                      index.html + articles
├── assets/
│   ├── css/style.css          ← edit this   (style.min.css is generated)
│   ├── js/config.js           ← form endpoint & WhatsApp number
│   ├── js/main.js             ← edit this   (main.min.js is generated)
│   ├── images/                optimised WebP photos, logo, OG image
│   ├── icons/                 favicons and app icons
│   ├── fonts/                 self-hosted Poppins + Inter (Google Fonts)
│   ├── vendor/                Bootstrap 5 and Bootstrap Icons
│   └── video/                 team video (1.4 MB)
├── data/products.json         product catalogue
├── docs/                      owner checklist & domain guide
├── tools/set-domain.sh        sets the real domain everywhere
├── favicon.ico, site.webmanifest, robots.txt, sitemap.xml, .nojekyll
├── CNAME.example              (see the domain guide)
└── .github/workflows/deploy.yml
```

## 3. Preview on your computer

Any static server works. With Python installed:

```bash
cd kayibue-hospital
python3 -m http.server 8080
```

Open <http://localhost:8080>. (Opening the HTML files by double-clicking mostly works, but the product list needs a server because browsers block loading `products.json` from `file://`.)

## 4. Connect the appointment form (Formspree)

1. Go to <https://formspree.io>, sign up with **kayibuehospital@gmail.com**, and create a new form.
2. Copy the endpoint (looks like `https://formspree.io/f/abcdwxyz`).
3. Open `assets/js/config.js` and paste it:
   ```js
   formEndpoint: "https://formspree.io/f/abcdwxyz",
   ```
4. Commit and push. Send a test enquiry and confirm it arrives in the inbox (Formspree asks you to confirm the first one).

Until this is done, the form **never pretends to send**. It tells the visitor it isn't connected and offers to send the same details by WhatsApp or email. When it is connected, the success message only appears after Formspree confirms receipt, and it says clearly that the enquiry is not yet a confirmed appointment.

Any other service that accepts a normal `POST` and returns JSON (Getform, Basin, Web3Forms with small changes) can be used instead.

## 5. Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `kayibue-hospital`) and upload/push all files, including the hidden `.github` folder and `.nojekyll`.
   ```bash
   git init
   git add .
   git commit -m "Kayibue website"
   git branch -M main
   git remote add origin https://github.com/<your-account>/kayibue-hospital.git
   git push -u origin main
   ```
2. In the repository go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` runs automatically. Watch it in the **Actions** tab. When it finishes, the site is live at `https://<your-account>.github.io/kayibue-hospital/`.

All links use relative paths, so the site works both at that address and on a custom domain.

*No-Actions alternative:* in Settings → Pages choose **Deploy from a branch → main → / (root)**. This also works, because the minified files are committed; just remember to run `npm run build` yourself after editing CSS or JS.

## 6. Custom domain

Full step-by-step instructions (DNS A records, CNAME, HTTPS) are in **[`docs/CUSTOM-DOMAIN.md`](docs/CUSTOM-DOMAIN.md)**. In short:

1. `bash tools/set-domain.sh https://www.your-domain.com` — updates canonical URLs, social tags, structured data, sitemap and robots.txt.
2. Add the DNS records at your domain registrar.
3. Enter the domain in **Settings → Pages → Custom domain**, then tick **Enforce HTTPS**.

## 7. Updating the website

| To change… | Edit |
|---|---|
| Text on a page | the matching `.html` file |
| Products, ingredients, registration numbers | `data/products.json` (fields left as `null` show a safe "ask our team" message) |
| Product photos | add a square WebP (600 × 600) to `assets/images/` and update `image` in `products.json` |
| Form endpoint / WhatsApp number | `assets/js/config.js` |
| Colours, fonts, spacing | `assets/css/style.css`, then `npm run build` |
| Behaviour | `assets/js/main.js`, then `npm run build` |
| Phone numbers, address, hours | search-and-replace across the `.html` files (they appear in the header, footer and contact sections) |
| New blog article | copy an article in `blog/`, change the text, add a card to `blog/index.html` and a line to `sitemap.xml` |

Then commit and push — GitHub Actions minifies the CSS and JS and redeploys automatically within a minute or two. If you change CSS/JS and want visitors' browsers to pick it up immediately, bump the `?v=20261210` number in the `<link>`/`<script>` tags.

**Rebuilding the minified files locally** (needs Node.js):

```bash
npm install
npm run build
```

**Optimising new photos:** export as WebP at about 1280 px wide (and a 640 px version for phones), quality 75–80. Free tools: <https://squoosh.app> or `cwebp`.

## 8. Quality checks performed

- All 13 pages load with no JavaScript errors.
- Every internal link, image, stylesheet, script and in-page anchor resolves (automated crawl).
- Layout checked at 320, 375, 768, 1024 and 1440 px with no horizontal scrolling.
- Form: required-field, email, phone and date validation; "not connected" fallback to WhatsApp/email; success and server-error paths tested against a mocked endpoint.
- Phone links use `tel:+233…`, email links use `mailto:`, WhatsApp links use `https://wa.me/233244809511`.
- Semantic landmarks, skip link, visible focus styles, labelled form fields, ARIA on menu/accordion, alt text on every image, reduced-motion support.

After going live, run **Lighthouse** in Chrome DevTools (or <https://pagespeed.web.dev>) on the live URL, and submit `sitemap.xml` in **Google Search Console**. Also create or claim a **Google Business Profile** for the hospital so it appears on Google Maps.

## 9. Responsible healthcare communication

The site deliberately avoids cure claims, testimonials, success rates, prices and unverified product details, and it does not tell anyone to replace prescribed medicine. Product claims and promotional wording must be cleared under the Ghana FDA *Guidelines for Advertisement of Regulated Products* before they are added. See the owner checklist.

---
Built by Notch-Ma Tech Solutions, Accra.
