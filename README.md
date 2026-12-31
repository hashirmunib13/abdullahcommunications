# Abdullah Communication – Next.js shop + Strapi admin

```
web/   Next.js 16 storefront (App Router, React 19, TypeScript)
cms/   Strapi 5.68 admin where the shop adds products and receives orders
```

**Requirements:** Node.js 22, 24 or 26. Don't run `npm install` inside a Google Drive / OneDrive / Dropbox folder – sync locks files and breaks `node_modules`. No Python or build tools are needed – the SQLite driver ships ready-made binaries for Windows, macOS and Linux.

Theme comes from the logo: charcoal `#2B2B2B` and yellow `#FFCB23` (tokens at the top of `web/app/globals.css`).

---

## 1. Run Strapi (cms/)

```bash
cd cms
cp .env.example .env          # Windows: copy .env.example .env
                              # then replace every "change-me" / key value with a random string
npm install
npm run develop               # http://localhost:1337/admin → create the first admin account
```

On first start Strapi automatically:
- gives the **Public** role read access to Products and Store Settings
- creates the **Store Settings** entry (address, delivery fees, terms)

### Create the API token for the website
Settings → API Tokens → **Create new API Token**
- Name: `website` · Duration: Unlimited · Type: **Custom**
- Permissions: Product → `find`, `findOne` · Store-setting → `find` · Order → `create`

Copy the token into `web/.env.local` as `STRAPI_API_TOKEN`. (Orders can only be created with this token – the public cannot write orders directly.)

### Instant updates (webhook)
Settings → Webhooks → **Create new webhook**
- URL: `https://YOUR-SITE/api/revalidate?secret=YOUR_REVALIDATE_SECRET`
- Events: all Entry events + Media events

Without the webhook, changes still appear within 60 seconds.

## 2. Run the website (web/)

```bash
cd web
cp .env.example .env.local    # Windows: copy … — then fill STRAPI_URL, STRAPI_API_TOKEN, REVALIDATE_SECRET
npm install
npm run dev                   # http://localhost:3000
```

If `STRAPI_URL` is empty the site runs on built-in demo products, and orders are not saved (a notice says so).

---

## Adding products (for shop staff)

Content Manager → **Product** → Create new entry → fill in → **Publish**.
Unpublish to hide a product (e.g. when sold). Drafts never show on the site.

| Field | Notes |
|---|---|
| Title | What customers see, e.g. “iPhone 13 128GB Blue, clean condition” |
| Type | `used` = Used Phone · `box` = Box Pack · `acc` = Accessory |
| Price | PKR, numbers only |
| Images | First image is the main photo |
| RAM / Storage | `gb8` shows as “8 GB”, `tb1` as “1 TB”. Leave RAM empty for iPhones |
| Seal | Used: Opened / Seem Original / Company Sealed · Box: Repacked / Company Packed |
| Unlock, Battery, Color | Free text (battery is shown for Apple only) |
| Accessory category, Origin | Accessories only |
| Limited offer | Shows the product under “Limited Time Offers” |
| Quantity enabled + Stock | Lets customers order more than one (up to stock). Stock 0 hides it. Used phones are always 1 |
| What’s great / Things to note | Used phones – one point per line |
| Specifications / Verdict | Specs for all phones; verdict shown on box packs |

**Store Settings** (single type): phone, WhatsApp number (e.g. `923001234567` – turns on the WhatsApp buttons), social links, maps link, delivery fees, terms.

## Orders

Each checkout creates an **Order** in Strapi with the customer’s name, phone, city, address, the items (title, price, qty at the time of order), linked products and totals. Prices are recalculated on the server from Strapi, so they can’t be changed from the browser. Staff set `orderStatus` (new → confirmed → delivered / cancelled) and can write `staffNotes`. Stock is not reduced automatically – update it (or unpublish) when an order is confirmed.

## Deploying

- **web/** → Vercel (or any Node host). Set the same env vars; set `NEXT_PUBLIC_SITE_URL` to the live domain.
- **cms/** → a Node host with a persistent disk or Postgres (`DATABASE_CLIENT=postgres`, `DATABASE_URL=…`). For uploads on hosts without a persistent disk, add a Cloudinary/S3 upload provider. Set `FRONTEND_URL` to the site domain.
