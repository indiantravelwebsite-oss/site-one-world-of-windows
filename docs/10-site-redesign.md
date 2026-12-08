# The other pages, the header and the footer

The homepage is unchanged below the new header and above the new footer. Every other page keeps its world (paper, ink, Fraunces and Instrument Sans, framed windows) and has a new structure.

## Pages

| Route | Structure | What is new |
|---|---|---|
| Header | 64 px, ink rule above | Four-pane window mark; current link framed like a pane; My Trip as a small window holding the three latest choices; full-width menu sheet on phones, closed by Escape |
| Footer | Ink ground | "The site gathers your choices. A person plans the trip."; three promises; Explore and Your trip; every destination A to Z; contact from `BRAND.contact` once set |
| `/destinations` | Regions, then windows | Search, region and travel-month filters kept in the URL; a month highlights each place's strip; places without a curated photograph show four catalogue panes, labelled |
| `/destinations/[slug]` | The pinned window | Photograph pinned in the left 42% from 1000 px; name, region, line in italic, best months, currency and language, then the things to do with Add in the first viewport, then known for; on phones the list follows the name; a trip line under the window; a trip bar on phones once anything is chosen; three neighbours in the same region |
| `/experiences` | Contents rail and tiles | Kinds as a rail with counts; four tiles per kind; inside a kind, a place filter kept in the URL |
| `/how-it-works` | Document | Contents rail; your three steps and the planner's two as two lanes meeting at Send; what to know; seven questions with answers that match the builder's rules |
| `/my-trip` | Route and windows | The places in order as a route; each place a window beside its items; the next step on ink |
| `/my-trip/details` | As before | Square chapter marks; framed notices in place of side rules |
| `404` | Window and ways back | Real photograph, destinations, My Trip, home |

## States

- Destination without a curated photograph: three or four catalogue panes fill the pinned window; one or two sit in a 4:3 landscape window. Caption "Photo from the catalogue's listing" or "Photos from the catalogue's listings"; with no images, the tag set in the frame.
- Catalogue sentences naming another business ("Travel Dreams", "AtlasDore") are dropped from destination lines.
- Catalogue names over 44 characters split at " — " or " (" into a display name and a two-line qualifier.
- Best time that names no months (United States): the text alone, no strip; excluded when a month filter is on.
- Index filters matching nothing: "No place matches all of that." with a reset.
- Trip line: "Nothing chosen yet" / "N chosen in Place · M in your trip" / "None from Place yet · M in your trip"; on phones "M in your trip".
- No JavaScript: all places, activities and tiles are readable; filters, Add and trip lines are hidden.

## Window flight

The flight lands on the pinned window. `measureHero()` builds the same frame, caption and trip line off-screen; the measured box equals the real box at 1440×900, 1280×800, 1024×768, 768×1024 and 390×844. `HERO_SIZES` is `(min-width: 1000px) 140vh, 113vw`, the hero's own `sizes`.

## Verification

Chromium, WebKit and Firefox (Playwright builds) against the dev server, each: homepage suite 8/8, edge cases 12/12, the builder walk at 1440 and 390 (one enquiry POST, answered 503 as designed), window flight wall, carousel and phone with scroll and carousel restored on Back. No horizontal overflow and no page errors on ten routes at 1440, 1280, 768 and 390. Production build passes. A separate design review ran on the captures; its eight material fixes were applied.

## Open questions

- What are the company's phone, WhatsApp, email, hours and address for the footer?
