# Bake House 15 - Admin App

A simple, single-admin bakery app for tracking customers, orders, special occasions, receipts and Excel backups.

- **One file app:** `index.html` (HTML + CSS + JavaScript + SheetJS, all inlined). No server, no install, no internet needed.
- **Data storage:** your browser's IndexedDB, on the device only. Nothing is sent anywhere.
- **Runs on:** laptop (Chrome/Edge) and Android tablet (Chrome). Installable as a PWA.
- **Hosting:** Cloudflare Pages (free) at `admin.bakehouse15.com`, protected by Cloudflare Access.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app (deploy this) |
| `manifest.json`, `icon-*.png` | PWA install info and icons |
| `service-worker.js` | Offline cache |
| `_headers` | Cloudflare security headers (noindex, CSP, no-cache for the service worker) |
| `robots.txt` | Disallows all crawlers |
| `dev-source/` | Readable source and the build script. Only needed if you edit the app |

## 1. Run locally (double-click)

1. Open `index.html` in Chrome or Edge.
2. A few sample customers and orders are created on first run. Remove them any time: **Backup** tab → **Clear sample data**.

Notes for local use:
- Data is tied to the browser profile and to how you opened the file (a `file://` page has its own storage). Always open it the same way and in the same browser.
- The offline/PWA features need `http(s)`, so they only work on the hosted version.

## 2. Change bakery name, address, phone

Open `index.html` in a text editor and edit the `CONFIG` block near the top of the script (search for `CONFIG`). Set `phone`, `address` and the thank-you line shown on receipts.

If you prefer to edit `dev-source/index.src.html` (much easier to read), run `node build.js` inside `dev-source/` to regenerate `index.html`.

## 3. Deploy to Cloudflare Pages

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages**.
2. Choose **Direct Upload**, name the project e.g. `bakehouse15-admin`, and upload this whole folder (or connect a **private** Git repo containing it).
3. **Never** put real customer data or Excel backups in that repo.
4. After deploy you get a `*.pages.dev` URL. Confirm it loads.

## 4. Add the custom domain `admin.bakehouse15.com`

1. Open the Pages project → **Custom domains** → **Set up a custom domain**.
2. Enter `admin.bakehouse15.com`. Because `bakehouse15.com` is already on Cloudflare DNS, the DNS record and SSL certificate are created automatically.
3. Wait until the status shows **Active**.
4. This is a separate Pages project from your storefront, and a different origin, so the storefront cannot read admin data.

## 5. Protect it with Cloudflare Access (allow only your email)

The app deliberately has no password screen of its own (a JavaScript login is not real security). Cloudflare Access does the gatekeeping:

1. Cloudflare **Zero Trust** dashboard → **Access** → **Applications** → **Add an application** → **Self-hosted**.
2. Application domain: `admin.bakehouse15.com`.
3. Add a policy: Action **Allow**, rule **Emails** = your email (add your wife's if needed).
4. Login method: **One-time PIN** (a code is emailed to you).
5. Also protect the `*.pages.dev` address of this project, otherwise it stays open: either add a second application for that hostname, or disable the `pages.dev` URL for the project.
6. Free plan covers up to 50 users.

There is also an optional **PIN lock** (Backup tab). It only hides the screen from casual visitors and is not security.

## 6. Install on the Android tablet

1. Open `https://admin.bakehouse15.com` in Chrome and sign in through Cloudflare Access.
2. Wait for the page to finish loading once (this caches it for offline use).
3. Chrome menu (⋮) → **Add to Home screen** / **Install app**.
4. Open it from the home screen. It now works offline.

The tablet and laptop have **separate databases**. To move data between them, use **Export to Excel** on one and **Import from Excel → Merge** on the other.

## 7. Printing receipts

Open an order → **Receipt**. Choose A5, A4 or 80mm thermal, then **Print**. On the tablet or when no printer is attached, use **Save as PDF / Share** (opens the share sheet on Android, or the print dialog where you can pick "Save as PDF").

## 8. Weekly backup routine (important)

Your data exists only inside the browser. Clearing site data, resetting the browser or losing the device wipes it.

1. Every week (set a recurring phone reminder, e.g. Sunday evening): **Backup** tab → **Export to Excel**.
2. Copy `bakery_backup_YYYY-MM-DD.xlsx` from Downloads to Google Drive or a pen drive.
3. The dashboard turns the "Last backup" tile red after 7 days.
4. To restore: **Backup** tab → **Import** → choose **Merge** (adds missing records) or **Replace** (erases first).
5. Do an occasional test restore into a different browser, so you know the backups work.

## How things work (for the curious)

- **Phone numbers** must be 10 digits starting with 6-9. `+91` and a leading `0` are stripped. A phone number can belong to only one customer.
- **Receipt numbers** are automatic: `BH15-0001`, `BH15-0002`, ...
- **Occasions** repeat every year; the dashboard shows those in the next 14 days.
- **Order total** = sum of (quantity × price) minus discount. **Balance** = total minus amount paid.
- Deleting a customer also deletes their orders (you are asked to confirm).

## Out of scope (for now)

Shared database across devices (possible later with Cloudflare Pages Functions + D1), storefront integration, online payments, GST invoicing.
