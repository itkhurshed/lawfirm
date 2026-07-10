# Hamza Ali Law Firm — Law Firm Automation System (Prototype)

A functional front-end prototype for a law firm management system, built with HTML, CSS, Bootstrap 5, and vanilla JavaScript. Bilingual English/Arabic (RTL) with a language toggle in every header. The firm is positioned as serving clients across the GCC — Bahrain, Kuwait, Oman, Qatar and Saudi Arabia.

## How to run

No build step or server needed. Unzip and open `site/index.html` in a browser (Chrome/Edge/Firefox). Everything runs client-side.

**If you tested an earlier version of this site in the same browser:** open it in a private/incognito window once, or see "Important: cached demo data" below.

## What this is — and isn't

This is a **working click-through prototype**, not a production system. There is no real server or database: all data (clients, cases, invoices, documents, etc.) is stored in the browser's `localStorage`. That means:

- Data persists only in the browser/device you're using, and resets if you clear browser data.
- Login is **not secure** — passwords are stored and compared in plain text. Do not use with real client data or the real passwords below in production.
- File "uploads" (documents and lawyer photos) are stored as base64 inside localStorage, which has a size limit (a few MB total) — fine for demoing, not for real file storage.
- The WhatsApp button opens a real WhatsApp chat (click-to-WhatsApp) — there is no automated auto-reply bot behind it, since real WhatsApp Business API automation requires a server and Meta API access that a static site can't provide.
- To go to production, replace `assets/js/db.js` and `assets/js/auth.js` with real API calls to a backend (Node/PHP/Laravel/etc.) and a proper database, and add real authentication (hashed passwords, sessions/JWT, HTTPS).

## Important: cached demo data

The demo database lives in your browser's `localStorage`, not in the files themselves. `assets/js/db.js` includes a seed-version check (`LF_SEED_VERSION`): every time the demo content changes, we bump it, and the site automatically refreshes its stored data on next load — no manual steps needed. If you ever want to force a full reset yourself, open DevTools console on the site and run `DB.reset()`, or clear the site's local storage from your browser settings.

## Structure

```
site/
  index.html, about.html, lawyers.html, practice-areas.html,
  case-studies.html, services.html, appointment.html, contact.html,
  login.html                     — public marketing site + login/register
  articles.html                  — articles/resources listing
  article-gcc-labor-law.html     — "Labor Law Across the GCC" summary article
  kuwait-labor-law-full.html     — Kuwait Labor Law No. 6/2010, full official text (embedded PDF)
  client/                        — client portal (6 pages)
  lawyer/                        — lawyer/staff workspace (12 modules)
  admin/                         — admin panel (9 pages)
  assets/css/style.css           — shared styling (incl. WhatsApp floating button, avatar styling)
  assets/img/logo-mark.svg       — logo icon used in the navbar/sidebar/footer/login brand badge
  assets/img/favicon.svg         — browser-tab icon (also used as a small footer mark)
  assets/js/db.js                — localStorage mock database + seed data (versioned, see above)
  assets/js/i18n.js              — EN/AR toggle + RTL switching
  assets/js/auth.js              — login/session/role guard
  assets/js/app.js               — shared UI helpers, generic CRUD table/modal renderer, file-type icons, avatar/WhatsApp helpers
```

## Demo accounts

| Role         | Username | Password   | Notes |
|--------------|----------|------------|-------|
| Super Admin  | khurshed | P@ssw0rd   | Mohammad Khurshed Alam — itkhurshed@gmail.com — full access, flagged "Super Admin" in Admin → Users |
| Admin        | admin    | admin123   | Standard admin |
| Lawyer       | lawyer1  | lawyer123  | Hamza Ali, founding partner |
| Lawyer       | lawyer2  | lawyer123  | |
| Client       | client1  | client123  | |
| Client       | client2  | client123  | |

Clients can also self-register from the Login page.

## Site contact information

The site's published contact details (footer, Contact page, Appointment page) are currently set to:

- **Email:** itkhurshed@gmail.com
- **Phone / WhatsApp:** +965 6664 8706
- **Address:** Kuwait City, Kuwait

These are editable anytime from **Admin → Website Content** without touching code.

## Document uploads (documents, contracts, lawyer photos)

Document upload fields (Client Portal → Documents, Lawyer Workspace → Documents & Contracts, Admin → Documents) now restrict the file picker to **PDF, DOC and DOCX**, and the document list automatically shows a red PDF icon or blue Word icon based on the uploaded file's extension. The lawyer photo upload field (Admin → Lawyers) is restricted to image files.

## Legal resources

- **Articles** (public nav) now lists two resources: the *Labor Law Across the GCC* comparison article, and the new *Kuwait Private Sector Labor Law — Full Text* page, which embeds the complete official English translation of Law No. 6 of 2010 (150 articles) sourced from the ILO NATLEX database / Kuwait's Public Authority for Manpower, with an "Open/Download Official PDF" button and a sourcing disclaimer.
- The same full-text resource is linked from the **Lawyer Workspace → Legal Notice Templates** page under a new "Reference Library" section, so lawyers can pull it up internally without leaving the app.
- We embedded the *official government-published translation* rather than writing our own version of the law, since fabricating or paraphrasing statutory text risks inaccuracy — the GCC comparison article remains our own summary (clearly framed as general information, not legal advice), while this page is the primary source itself.

## Feature map (against the original spec)

- **Public site**: Home, About, Lawyers/Team, Practice Areas, Case Studies, Legal Services, Articles, Appointment Booking, Contact, Client Login — all bilingual, all reachable from the top nav.
- **Client portal**: dashboard, case status, document upload/download (PDF/Word), appointment booking, invoice payment (simulated), messaging with assigned lawyer.
- **Lawyer workspace**: client management, case management, court hearing dates, appointment calendar, document/contract storage (PDF/Word), invoicing & payment tracking, legal notice templates + reference library, task management, reminders, case notes, reports dashboard (Chart.js).
- **Admin panel**: manage lawyers (incl. photo upload), manage clients, create/assign cases, manage documents (PDF/Word), manage payments, manage appointments, manage website content (live-edits the public Home/About/Contact pages, including phone/email/address/WhatsApp), manage users & roles/permissions (incl. Super Admin flag).
- **Key fields** (client name, Civil ID/passport, phone/email, case number, court name, case type, lawyer assigned, hearing date, case status, fees, payment status, uploaded documents) are all present across the case/client/invoice/document forms.

## Notes on the "automation" pieces

- Booking an appointment on the public site automatically creates/matches a client record and a "Pending" appointment that shows up in the Lawyer and Admin appointment modules.
- Admin's **Website Content** page edits (phone, email, address, WhatsApp number, hero/about copy) are read live by the public pages, simulating a lightweight CMS.
- Legal notice templates can be viewed and downloaded as `.txt` files, ready to be copied into a Word template for signature.
- Lawyer photo uploads in Admin → Lawyers are converted to base64 and stored per-lawyer, then rendered automatically wherever that lawyer appears on the site — no code changes needed.
- Uploaded documents automatically get a PDF or Word icon based on file extension.

## Suggested next steps for production

1. Stand up a real backend (REST/GraphQL API) and database (PostgreSQL/MySQL) mirroring the `db.js` schema.
2. Add real authentication (hashed passwords, sessions, 2FA for staff — especially for Super Admin accounts) and server-side authorization checks (not just client-side `lfGuard`).
3. Move file uploads (documents and lawyer photos) to real storage (S3-compatible) instead of base64 in localStorage — this also removes the current few-MB localStorage ceiling.
4. For real WhatsApp automation (auto-replies, chatbots), integrate the WhatsApp Business Platform (Meta Cloud API) or a provider like Twilio/360dialog on a real backend — this cannot be done from static HTML/JS alone.
5. Add audit logging or e-signature integration for contracts/legal notices.
6. Replace the placeholder logo/initials avatars with final brand assets and real staff photography once available.
7. Periodically re-check the embedded Kuwait Labor Law PDF link and re-confirm no amendments have superseded it; have all legal content reviewed by a locally licensed lawyer before client-facing use.
