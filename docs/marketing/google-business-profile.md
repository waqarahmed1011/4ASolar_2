# Google Business Profile — setup guide for 4A Solar

A Google Business Profile (GBP) is what shows up in Google Maps and the "map pack" when someone searches
"solar installer near me" or "solar Chicago". It is the single biggest driver of local leads and reviews.
It must be created and verified by the business owner (Google sends a verification code), so these are
the steps and the ready-to-paste content.

## 1. Create and verify
1. Go to https://business.google.com and sign in with the Google account that should own the profile
   (ideally one tied to info@4asolar.com).
2. Business name: **4A Solar** (no extra keywords — Google penalizes keyword stuffing).
3. Primary category: **Solar energy contractor**.
   Additional categories: *Solar energy equipment supplier*, *Electrician*, *Electric vehicle charging station contractor*, *Roofing contractor*.
4. Location: choose **"No, I deliver goods and services to my customers"** and *do not show an address*
   (we don't publish one). This makes it a service-area business.
5. Service areas (add up to 20): Chicago, Evanston, Skokie, Oak Park, Naperville, Schaumburg,
   Arlington Heights, Des Plaines, Park Ridge, Glenview, Wilmette, Northbrook, Niles, Morton Grove,
   Palatine, Elmhurst, Downers Grove, Aurora, Joliet, Orland Park.
6. Phone: 773-502-1529 · Website: https://4asolar.com
7. Verify (video or postcard, whichever Google offers).

## 2. Fill in the profile

**Hours:** Mon–Fri 8:00–18:00, Sat 9:00–15:00, Sun closed.

**Business description (750 characters max):**
> 4A Solar is an engineer-led solar company based in Chicago, serving Chicago and the surrounding suburbs. Founder Sam Syed is a former Motorola Senior Electrical Engineer and NABCEP Certified PV Installation Professional, PV System Inspector and PV Technical Sales professional with 15+ years in solar, 100+ systems installed and 200+ solar professionals trained. We design and install residential, commercial and non-profit solar, battery storage and EV chargers, and provide maintenance, solar panel repair and roof repair, including solar remove-and-reinstall. We're a participating Illinois Shines and Illinois Solar for All contractor. Every system is sized from your real usage. No pressure. Keep it simple.

**Services (add each with a short description):** Residential Solar Installation · Commercial Solar ·
Solar for Non-Profits · Battery Storage · EV Charger Installation · Solar Maintenance & Cleaning ·
Solar Panel Repair · Roof Repair & Solar Remove/Reinstall · Solar Incentives Consulting.

**Attributes:** Online appointments, Onsite services, Online estimates.

**Booking link:** https://4asolar.com/book

**Photos:** logo, cover photo, and — most important — real job-site photos (before/during/after),
the team, the truck. Add 3–5 new photos every month. Real photos outperform stock by a wide margin.

## 3. Get the review link
In the profile, click **Ask for reviews** → copy the short link (looks like `https://g.page/r/XXXX/review`).
Send it to us and we'll set it in `src/lib/site.ts` → `REVIEW_PLATFORMS` (Google), which powers the
homepage review badges, the testimonials page and https://4asolar.com/review.

## 4. Ongoing (15 minutes a week)
- Reply to every review within 48 hours — thank by name, mention the city/service naturally.
- Post a Google update every 1–2 weeks (a finished project, an incentive deadline, a tip).
- Keep hours current for holidays.
- Answer questions in the Q&A section yourself before others do.
