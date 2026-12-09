# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: a person planning a leisure trip abroad from India, most often from Mumbai, Delhi, Bengaluru or another metro. They browse on a phone in short, interrupted sessions and on a laptop in longer ones, often on mobile data and older Android devices. They are comparing destinations, want to see what a place actually looks like, and want a person to assemble and price the trip rather than booking parts themselves.

Secondary: the company's admin, who reads enquiries, contacts the customer, agrees a price, shares an invoice link and later records a payment received through another channel.

## Product Purpose
A travel company's website. Visitors browse destinations and activities, collect activities in My Trip, add trip details and send one enquiry. A person follows up, agrees a plan and a price, and may share an invoice link. Success is a visitor who reaches a real place, picks real things to do, and sends an enquiry that a planner can act on.

## Positioning
Real photographs of real places as the way in ("windows"), and a person, not a checkout, at the end. The site gathers choices; it never sells, books or takes payment.

## Operating Context
- The trip selection is stored on the visitor's device until they send it; nothing about browsing is sent before that.
- The catalogue (51 destinations, 591 activities) is read from a Neon database owned by another project, read only.
- Hosting is Cloudflare (Astro). Review work goes to `review/*` branches; nothing is merged or deployed without the owner.

## Capabilities and Constraints
- No payment gateway, no Pay button, no copy implying online payment.
- Catalogue prices are starting prices, labelled indicative, in each place's own currency; no totals across currencies.
- The enquiry endpoint returns "unavailable" until a safe write path exists; success is never faked.
- The company is Vectis Travel Private Limited, trading as Vectis Travel, at www.vectistravel.in. Name, address (Office 42/B, 4th Floor, B Wing, Mittal Court, Nariman Point, Mumbai 400021), email (admin@vectistravel.in) and phones (+91 70211 62567, +91 90822 86248) live in one config value, src/config/brand.ts. WhatsApp and office hours are not confirmed.
- The homepage (wall, carousel and the sections below it) is locked.
- The window flight from homepage to destination page is kept; its landing spot may move.

## Brand Commitments
- The homepage's visual world binds every other page: paper, ink, the display serif, framed photographs as windows.
- Voice: plain, informative, never persuasive pressure.

## Evidence on Hand
- Licensed photographs with provenance in `assets/source/PROVENANCE.md`; catalogue images are the catalogue's own.
- No testimonials, reviews, staff photos, timelines, guarantees or social proof exist; none may be invented.
- No AI-generated landmarks may be shown as photographs of real places.

## Product Principles
- Show the real place before asking for anything.
- A person plans the trip; the site only gathers.
- Honest numbers: indicative prices, real counts, no urgency.
- Survive interruption: the selection and answers persist on the device.

## Accessibility & Inclusion
Keyboard and screen-reader complete, reduced-motion versions with nothing essential hidden, legible text over every image, touch targets of at least 44 px, works without JavaScript for reading.
