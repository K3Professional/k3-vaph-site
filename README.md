# K3 Philippines website

The public website for **K3 Philippines**, K3 Professional Services' virtual assistant program for Filipinos: the K3 VA Academy, specialty certificates, career services and digital downloads, priced in pesos.

- **Live address:** https://vaph.k3professionalservices.com (once Phase 2 is done)
- **Built with:** plain HTML and CSS, plus a little JavaScript. There's no framework and no build step: the files in this folder are exactly what visitors get.
- **Look:** copied from the main K3 site (`K3Professional/k3-website`): `css/style.css`, the fonts and the logo. Anything new for the Philippines goes in `css/ph.css`.

## What's in the folder

| File / folder | What it is |
| --- | --- |
| `index.html` | The main page: Academy, specialties, career services, downloads, free tools, team, FAQ, contact |
| `verify.html` | The public certificate check page |
| `data/certificates.json` | The list of issued certificates that `verify.html` reads |
| `css/` | `style.css` (from the main K3 site), `fonts.css`, `ph.css` (Philippines additions) |
| `fonts/` | Self-hosted fonts (Playfair Display, DM Sans), so pages load fast with no Google requests |
| `images/` | Logo, favicon and photos |

## How to update prices

Prices are typed directly into `index.html`. Search for the old price (for example `₱999`) and change it everywhere it appears: on the card, in the "or 2 × ..." line under it, and in the FAQ if it's mentioned there.

Keep the prices the same as checkout. If a price changes in checkout, change it here too, and the other way round.

## How to update links (buttons)

Every sign-up, booking and buy button gets its address from the `LINKS` list near the bottom of `index.html`:

```js
const LINKS = {
  checklist: "",  // free VA Starter Checklist sign-up
  book: "",       // booking page
  starter: "",    // checkout: VA Starter
  ...
};
```

Paste the full web address between the quotes, for example `checklist: "https://example.systeme.io/checklist",`. A button with an empty link scrolls to the "Your Next Step" contact section, so nothing ever breaks. The Facebook link is hidden until its address is filled in.

**Where the links go today (December 2026):**

| Link | Goes to |
| --- | --- |
| Every buy / enroll button | Resumaire's public peso price list, at the right section: `https://resumaire.com/ph/pricing#g-academy` (also `#g-specialty`, `#g-labs`, `#g-downloads`). Buying there needs a Philippine mobile number. |
| Founding cohort | The same Academy section. Resumaire sells the 20 seats and stops on its own when they're gone. |
| Book a free call | Your Microsoft Bookings page (ConsultingAppointments) |
| Free checklist, free live session, placement form, Facebook | Not ready yet, so they point to the contact section (Facebook is hidden) |

If a price changes in Resumaire (`config/ph-catalog.json` there), change it on this site too.

## The "Interested in placement?" form (Microsoft Forms)

1. Go to **forms.office.com** (signed in with your K3 Microsoft 365 account), then **New Form**. Title: *Interested in placement? (Certified K3 VA graduates)*.
2. Add these questions:
   1. **Full name** (Text, required)
   2. **Email** (Text, required)
   3. **Certificate ID** (Text, required). Subtitle: *Printed at the bottom of your certificate, for example K3-VA-2027-0001.*
   4. **Specialty certificates you've earned** (Choice, allow multiple answers): Client Success Specialist · Medical Admin VA · Customer Experience & Mystery Shopper · Chatbot & Website Tester · Social Media VA · AI-Powered VA · None yet
   5. **Portfolio link** (Text, optional). Subtitle: *Your Resumaire portfolio, for example https://resumaire.com/p/your-name, or any other link.*
   6. **Consent** (Choice, required, one option): *I agree that K3 Professional Services may share my name, email, certificate ID, specialties and portfolio link with its placement partner so they can consider me. I understand this is not a promise of a referral, placement or job.*
3. **Settings:** *Anyone can respond*; turn **off** "Record name".
4. Click **Collect responses**, copy the link, and paste it into `placement: ""` in `index.html`.

Answers land in the form's **Responses** tab, and you can open them in Excel.

## Certificates: how the check works and how to add graduates

The certificate check page (`/verify`) looks in two places, in this order:

1. **Resumaire, live.** Certificates Resumaire issues (automatically when a student finishes an Academy course, or "by hand" in Admin → Academy → Certificates) show up immediately. Revoking one in Resumaire shows up immediately too. Nothing needs to be copied to this site.
2. **`data/certificates.json` on this site.** This is only for certificates made with the K3 certificate kit outside Resumaire.

If an ID is in both, Resumaire's answer is shown.

**Numbers never overlap.** Resumaire numbers its certificates from 0001 upward (K3-VA-2027-0001, -0002, ...). **Certificates made with the kit start at 9001** (K3-VA-2027-9001, -9002, ...). Never reuse a number.

Wherever possible, issue certificates in Resumaire (by hand if the VA trained elsewhere): it records the graduate's consent and handles revoking. Use the kit only when that isn't possible.

### Adding graduates with the kit

1. In the kit's `graduates.csv`, give each graduate the next free number from 9001 up (`cert_id,name,program,date`).
2. Run the kit: `python make_certificates.py graduates.csv`. It makes one PDF per graduate in `out/` and updates the kit's `certificates.json`.
3. Copy the kit's `certificates.json` over this site's `data/certificates.json`.
4. Commit and push (see "How deploys work"). The check page has the new list within a minute or two.

Kit notes:
- The kit needs **Python** and **Playwright** (`pip install playwright` then `playwright install chromium`). Python isn't installed on the office computer yet.
- On Windows, the kit's date line (`%-d`) stops with an error. Change `date.strftime("%B %-d, %Y")` to `f"{date:%B} {date.day}, {date.year}"` before running it there.

The file looks like this. Each key is a certificate ID:

```json
{
  "K3-VA-2027-9001": {
    "name": "Full Name",
    "program": "Certified K3 Virtual Assistant",
    "date": "February 14, 2027",
    "status": "Valid"
  }
}
```

To revoke a kit certificate, change its `"status"` to `"Revoked"` and push. Don't delete it, so a business checking it sees that it's no longer valid.

**Privacy:**
- A graduate's name, program and date appear on the public check page only if they agreed to it at enrollment.
- This repository is **public**, so names in `data/certificates.json` can also be read on GitHub, and they stay in the repository's history even after removal.
- Resumaire-issued certificates never come here, which is one more reason to prefer them.

**Links on certificates:** `https://vaph.k3professionalservices.com/verify?id=K3-VA-2027-0001` opens the check with the result already shown (`verify.html?id=...` works too).

**Known limit:** Resumaire allows 60 checks an hour per visitor. After that, or if Resumaire can't be reached, the page only looks in `certificates.json` and may say "not found" for a Resumaire certificate. The message tells the visitor to try again in an hour.

## How deploys work

The site is hosted on **Cloudflare Pages** (free plan), in the Cloudflare account for k3professionalservices@outlook.com, project **k3-vaph-site**, connected to the GitHub repository `K3Professional/k3-vaph-site`.

- **Addresses:** https://vaph.k3professionalservices.com (main) and https://k3-vaph-site.pages.dev (Cloudflare's own address for the same site).
- **DNS:** the domain's DNS is at **Hostinger**. The only record for this site is a CNAME: `vaph` → `k3-vaph-site.pages.dev`. The main K3 site and the notary site stay on Netlify, untouched.
- **Visitor stats:** Cloudflare Web Analytics (free, no cookies). See them in Cloudflare under **Analytics → Web analytics**. The snippet sits at the bottom of every page; copy it into any new page.
- **Pretty addresses:** Cloudflare drops `.html`, so `verify.html?id=...` redirects to `verify?id=...`. Both work, and the ID is kept.
- Every push to the `main` branch goes live automatically within a minute or two.
- There's no build command; Cloudflare serves the folder as it is.
- To undo a bad change, open the Cloudflare Pages project, go to **Deployments**, and choose **Rollback** on the last good one.

## The Philippines-only gate

`functions/_middleware.js` runs on Cloudflare before each page is shown. It uses Cloudflare's guess of the visitor's country:

- **In the Philippines:** the site shows normally.
- **Anywhere else:** the visitor is sent to `outside-ph.html`, which explains that the programs and peso prices are for Filipinos in the Philippines. It offers two buttons:
  - **"I'm a Filipino working abroad"** saves a cookie (`k3_ofw=1`, 90 days) and takes them on to the page they asked for.
  - **"Go to K3 Professional Services (US)"** goes to the main K3 site.
- **Never gated:** the certificate check (`verify`, `data/certificates.json`), the gate page itself, `privacy`, `terms`, `robots.txt`, `sitemap.xml`, and the `css/`, `fonts/` and `images/` folders. `_routes.json` keeps those files from running the gate at all, which keeps them fast and free.
- **Crawlers go through,** so link previews and search listings work: Facebook (`facebookexternalhit`, `Facebot`), Google, Bing, LinkedIn, X/Twitter and TikTok. They visit from outside the Philippines, so without this, Facebook previews and Google listings would break.
- **Which countries go straight through:** only the Philippines. To add one, put its two-letter code in `ALLOWED_COUNTRIES` at the top of `functions/_middleware.js` (for example `new Set(["PH", "AE"])`).
- **If Cloudflare doesn't know the country,** the visitor is let in rather than blocked.

**This is a friendly filter, not a lock.** Anyone using a VPN set to the Philippines gets straight through, and anyone can tap "I'm a Filipino working abroad". The real protection is the checkout: peso prices are charged only through checkout with Philippine payment methods and details.

**Testing the gate on your own computer:** run the local Cloudflare server from this folder (needs Node.js):

```powershell
npx wrangler@4 pages dev . --port 8788
```

Then open these addresses. Faking a country this way only works on your computer, never on the live site:

- http://localhost:8788/?k3_country=PH shows the site, as a visitor in the Philippines sees it.
- http://localhost:8788/?k3_country=US shows the gate page.

To start over after testing the button, delete the `k3_ofw` cookie, or use a private window.

## Other pages

| File | What it is |
| --- | --- |
| `privacy.html` | Privacy notice (Philippine Data Privacy Act of 2012). Update the date at the top when you change it. |
| `terms.html` | Terms: payments, installments, refunds (all sales final; one reschedule with 48 hours' notice), certificates, acceptable use. |
| `outside-ph.html` | The page visitors outside the Philippines see (see the gate section above). |
| `404.html` | Shown for any address that doesn't exist. |
| `robots.txt`, `sitemap.xml` | For search engines. Add any new public page to `sitemap.xml`. |
| `images/share.png` | The 1200×630 picture Facebook, Messenger and LinkedIn show when someone shares a link. Every page names it in its `og:image` tag. |

**When you add a new page,** copy the `<head>` tags (title, description, `og:` and `twitter:` tags), the footer with the Privacy and Terms links, and the analytics snippet from an existing page.

**After changing the share image,** paste the site address into Facebook's Sharing Debugger (developers.facebook.com/tools/debug) and click **Scrape Again**, so Facebook drops its old copy.

## Rules for this repository

- **This repository is public. Never commit secrets:** no API keys, passwords or private links. The `.gitignore` blocks `.env` files.
- **Never put paid downloads here** (planners, toolkits, scripts). Checkout delivers them after payment. The `.gitignore` blocks PDF files as a safety net.
- **Never put internal information here:** business client prices, VA Sparks fees, tester pay or profit numbers.
- **Never invent testimonials, reviews, student counts or results.**
- **Certificates:** always call them K3 training certificates, never government (TESDA) credentials.
- **Jobs:** never promise jobs or placement. The approved wording is "top graduates can be referred to our placement partner."
- **Location:** describe K3 as "based in Florida, USA."
- **Contact:** kgray@k3professionalservices.com

## Previewing on your own computer

Open `index.html` in a browser, or for the certificate check to load its list, run a small local server from this folder:

```powershell
npx serve .
```

Then open the address it prints (usually http://localhost:3000).
