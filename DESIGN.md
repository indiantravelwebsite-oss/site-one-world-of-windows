---
name: Vectis Travel
description: Real photographs of real places, framed as windows on a near-white page; a person, not a checkout, at the end.
colors:
  paper: "#f1f1f1"
  paper-2: "#e6e6e4"
  paper-3: "#ffffff"
  ink: "#010101"
  ink-2: "#3d3d3d"
  ink-3: "#636363"
  rule: "rgb(1 1 1 / 0.18)"
  rule-soft: "rgb(1 1 1 / 0.09)"
  yours: "#8b3126"
  yours-hi: "#72261d"
  yours-rule: "rgb(139 49 38 / 0.55)"
  on-yours: "#fdf9f3"
  shadow: "rgb(0 0 0 / 0.18)"
  error: "#9a3324"
  cream: "#fdf9f3"
  cream-2: "#f4ede2"
  band-paper: "#010101"
  band-paper-2: "#111111"
  band-paper-3: "#000000"
  band-ink: "#f1f1f1"
  band-ink-2: "#c2c2c2"
  band-ink-3: "#8c8c8c"
  band-rule: "rgb(241 241 241 / 0.2)"
  band-rule-soft: "rgb(241 241 241 / 0.1)"
  band-yours-tint: "#d98a78"
  band-shadow: "rgb(0 0 0 / 0.4)"
typography:
  display:
    fontFamily: "'Fraunces Variable', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
    fontSize: "clamp(2.6rem, 1.8rem + 4vw, 5.2rem)"
    fontWeight: 380
    lineHeight: 1.05
    letterSpacing: "-0.01em"
    fontVariation: "'opsz' 96, 'SOFT' 30"
  headline:
    fontFamily: "'Fraunces Variable', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
    fontSize: "clamp(2rem, 1.6rem + 2vw, 3.2rem)"
    fontWeight: 380
    lineHeight: 1.05
    letterSpacing: "-0.01em"
    fontVariation: "'opsz' 96, 'SOFT' 30"
  title:
    fontFamily: "'Fraunces Variable', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
    fontSize: "clamp(1.2rem, 1.1rem + 0.5vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.2
    fontVariation: "'opsz' 24"
  body:
    fontFamily: "'Instrument Sans Variable', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1rem, 0.95rem + 0.25vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "'Instrument Sans Variable', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(0.82rem, 0.78rem + 0.2vw, 0.92rem)"
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: "0.03em"
  label:
    fontFamily: "'Fraunces Variable', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif"
    fontSize: "clamp(0.82rem, 0.78rem + 0.2vw, 0.92rem)"
    fontWeight: 400
    letterSpacing: "0.12em"
    fontFeature: "all-small-caps"
    fontVariation: "'opsz' 14"
rounded:
  none: "0"
  field: "2px"
  pill: "999px"
spacing:
  space-1: "0.5rem"
  space-2: "1rem"
  space-3: "1.5rem"
  space-4: "2.5rem"
  space-5: "4rem"
  space-6: "6.5rem"
  gutter: "clamp(1rem, 4vw, 3rem)"
  max: "88rem"
  header-h: "4rem"
  matte: "6px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.25rem"
    height: "2.9rem"
  button-primary-hover:
    backgroundColor: "{colors.yours-hi}"
    textColor: "{colors.on-yours}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.25rem"
  button-ghost-hover:
    backgroundColor: "{colors.paper-2}"
  add-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.body-small}"
    rounded: "{rounded.pill}"
    padding: "0.55rem 1.05rem 0.55rem 0.9rem"
    height: "2.75rem"
  add-toggle-pressed:
    backgroundColor: "{colors.yours}"
    textColor: "{colors.on-yours}"
  window-frame:
    backgroundColor: "{colors.paper-2}"
    rounded: "{rounded.none}"
    padding: "{spacing.matte}"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0.8rem 0.95rem"
    height: "3.1rem"
  choice-option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.75rem 1rem"
    height: "3.3rem"
  nav-link:
    textColor: "{colors.ink-2}"
    typography: "{typography.body-small}"
    rounded: "{rounded.none}"
    padding: "0 0.8rem"
    height: "2.5rem"
  site-header:
    backgroundColor: "{colors.paper}"
    height: "{spacing.header-h}"
  site-footer:
    backgroundColor: "{colors.band-paper-3}"
    textColor: "{colors.band-ink-2}"
---

# Design System: Site One

## Overview

**Creative North Star: "The Framed Window"**

Every page is a near-white sheet in black type (the palette is called Monochrome with oxblood), and every real place on it a photograph set into a window: a 1px rule, a 6px raised matte, the picture, and a small-caps caption beneath naming the place, the light and the photographer. The interface stays in black, white and grey so the places read as views, not advertisements. Where a section is set apart (the moods, who does what, the planner lane, the next step, the footer) the page turns black and the same roles take inverted values; the homepage wall alone sits on cream, so its photographs read as prints on a wall. One colour, oxblood, is kept for what is yours. The homepage established this world and binds every other page.

The system is editorial and ledger-like rather than app-like. Content runs in columns divided by hairline rules; lists are ruled ledgers (a black rule on top, soft rules between rows); numbers are tabular. Depth is almost absent: surfaces are flat, set apart by tone (the near-white ground, a raised grey, and black bands), and the only lift is for things that float over the page for a moment. Motion is about windows: a photograph that flies from the homepage into the destination page's pinned window, a matte that falls away as a window opens, frames that take an oxblood hairline under the pointer.

The voice of the surface is plain and honest. Prices are always labelled indicative, catalogue photographs are always labelled as the catalogue's, and there is no payment UI anywhere.

**Key Characteristics:**
- Near-white ground with one raised grey, black type, one hairline rule weight; black bands for sections set apart; cream only under the homepage wall; oxblood for what is yours.
- Photographs framed as windows: 1px rule, 6px matte, small-caps caption.
- Fraunces (variable, optical sizes) for names and headings; Instrument Sans for reading and controls.
- Square frames and panels; pill shape reserved for actions.
- Flat at rest; ledgers and rules instead of cards and shadows.

## Colors

Monochrome with oxblood: near-white pages in black type, black bands where a section is set apart, cream only under the homepage wall, and one colour, oxblood, for what belongs to the visitor; the photographs hold every other colour. The palette draws on two Awwwards palettes: Travel Next Level (#010101 / #F1F1F1) and Badrutt's Palace Hotel (#8B3126 / #FDF9F3). Every text pair passes WCAG AA (Black 18.5:1, Graphite 9.6:1, Pewter 5.3:1 and Oxblood 7.2:1 on Paper White; Pewter 4.8:1 on Raised Stone; Cream 7.8:1 on Oxblood; inside black bands Band Silver 11.7:1 and Band Ash 6.2:1 on black, Oxblood Tint 7.8:1). The page declares `color-scheme: light` and a Paper White theme colour (#f1f1f1); the favicon is a Paper White square with a black window frame, a cream pane above and an oxblood pane below.

The token names are roles (`--paper` the ground, `--ink` the type, `--yours` the oxblood), so the same rule renders correctly on the page, in a black band and on the homepage wall.

### Primary
- **Black** (ink, #010101): headings, body and primary controls. Primary buttons, the open phone Menu button, the selected kind tab and the skip link are black pills or blocks with Paper White text; checked choices fill black; ledgers, the route and section heads open with a black rule; field and choice focus is a black border and outline.

### Secondary
- **Oxblood** (yours, #8b3126): what is yours. The trip count on the My Trip link, the pressed Add toggle, the frame of a chosen tile, thumbnail or homepage pick, the order numerals on My Trip, best months in the almanac, the Send step on How it works, done marks on the trip details rail. It also carries a few house details: the 3px header lintel, the phone menu panel's 3px base rule, the next-step panel's 3px top line, the focus ring on the page, text selection (Cream on Oxblood), the small square beside the current page in the phone menu and beside each "known for" item.
- **Deep Oxblood** (yours-hi, #72261d): oxblood under the pointer (primary-button hover, pressed-Add hover), the "Send" tag's text on How it works, and a picked best month in the mini almanac.
- **Oxblood Hairline** (yours-rule, oxblood at 55%): the hover frame on windows, tiles and wall photographs; the My Trip link's resting frame; the footer's top hairline; the trip sheet's heading rule; the phone trip bar's inner frame.
- **Cream** (on-yours, #fdf9f3): the type on any oxblood fill.

### Neutral
- **Paper White** (paper, #f1f1f1): the page ground, the header, fields, choice options, the inset ring inside the current nav link's doubled frame, the trip sheet on the homepage's things-to-do band, and credit chips laid over photographs (at 90%).
- **Raised Stone** (paper-2, #e6e6e4): one step up. Window mattes and mounts, tile frames, thumbnail frames, empty photograph placeholders, the homepage "things to do" band, the trip sheet, the destinations filter bar, the open phone menu panel, hover fills for ghost controls and the Add toggle, the scrollbar track.
- **White** (paper-3, #ffffff): the lightest token; no light surface uses it today. Inside black bands the same role is Deepest Black, the footer's ground.
- **Graphite** (ink-2, #3d3d3d): secondary text, ledes, captions, inactive nav links, and the inner line of the current nav link's doubled frame.
- **Pewter** (ink-3, #636363): the quietest text: counts, country names, hints, "indicative" notes, almanac labels and off months; also the scrollbar thumb and field hover borders.
- **Hairline** (rule, black at 18%): the 1px frame of every window, tile and field; dividers between ledger rows.
- **Soft Hairline** (rule-soft, black at 9%): lighter dividers inside sheets and lists, the header's bottom edge, unmarked almanac months.
- **Shadow** (shadow, black at 18%): the only shadow colour, used by the floating drops in Elevation & Depth.
- **Brick** (error, #9a3324): form errors only, on the trip details builder (border, message, a 6% tint over Paper White for the error summary).

### Black bands
`.moods`, `.lanes`, `.site-footer`, `.mytrip__aside`, `.lane--planner`, and `.dest-trip` below 1000px redefine the same roles in black; nothing inside them picks its own dark values.
- **Band Black** (band-paper, #010101): the band's ground (the homepage moods and "who does what" sections).
- **Raised Black** (band-paper-2, #111111): the raised step inside a band: the next-step panel on My Trip, the planner lane on How it works, the phone trip bar, photograph placeholders in the moods.
- **Deepest Black** (band-paper-3, #000000): the footer's ground.
- **Band White** (band-ink, #f1f1f1): headings, body and links in a band; the band's focus ring.
- **Band Silver** (band-ink-2, #c2c2c2): secondary text in a band.
- **Band Ash** (band-ink-3, #8c8c8c): quiet text in a band, including the footer's small-caps column heads and base line.
- **Band Hairline / Soft Hairline** (band-rule and band-rule-soft, near-white at 20% and 10%): rules inside a band.
- **Oxblood Tint** (band-yours-tint, #d98a78): the band's `--yours-hi`; the only oxblood ever used as text in a band (the phone trip bar's link).
- **Band Shadow** (band-shadow, black at 40%): drops cast from inside a band.

### Cream wall
- **Cream** (cream, #fdf9f3) and **Raised Cream** (cream-2, #f4ede2): the homepage wall (the hero) only, mapped onto `--paper` and `--paper-2`, so its photographs read as prints on a wall.

### Named Rules
**The Black Sets a Section Apart Rule.** A section that stands apart from the page (the moods, who does what, the planner lane, the next step, the footer, the phone trip bar) turns black by redefining the role tokens, never by tinting a panel or adding a hue. Everything else stays near-white; only the homepage wall is cream.

**The Oxblood Means Yours Rule.** Oxblood marks what the visitor has chosen or owns (trip count, pressed Add, chosen frames, order numerals, best months, the Send step, the My Trip link's frame) and a few house details (lintel, footer hairline, next-step top line, menu base rule, hover frames, primary hover, focus on the page, selection). It is never a heading colour, a body text colour or a decorative fill. Inside a black band it is only a fill under Cream type, and Oxblood Tint is the only oxblood set as text.

## Typography

**Display Font:** Fraunces Variable (with Iowan Old Style, Palatino Linotype, Georgia)
**Body Font:** Instrument Sans Variable (with Helvetica Neue, Arial)
**Label Font:** Fraunces in all-small-caps at optical size 14

**Character:** A soft, high-contrast old-style serif for places and headings, tuned with optical size and the SOFT axis, over a plain grotesque for reading and controls. Names of places and activities are always in the serif; instructions and controls in the sans.

### Hierarchy
- **Display** (380, step 4, line-height 1.05, -0.01em): page titles; destination names at roughly 88px on desktop. The homepage's hero lines go larger (up to 8.4rem at weight 330, opsz 144) and are the homepage's own.
- **Headline** (380, step 3): section headings such as "15 things to do", place names in My Trip groups, the footer's closing line.
- **Title** (400, step 1, opsz 24, line-height 1.2): activity names, window place names, route stops, ledger entries.
- **Body** (400, step 0, line-height 1.5): reading text in measures of 40 to 64ch. Ledes switch to the serif at step 1, weight 350, in Graphite.
- **Body small** (step -1, 0.03em tracking): nav links, buttons, prices, hints and meta lines.
- **Label** (small caps, 0.1 to 0.12em tracking, opsz 14): photograph captions and credits, "indicative", almanac row names, footer column heads.

### Named Rules
**The Names in Serif Rule.** A place or a thing to do is always set in Fraunces; a control or an instruction never is.

**The Label Below Rule.** Small-caps labels caption or follow what they describe (under a photograph, beside a price, under a title). A label never sits above a heading as a kicker.

## Layout

A centred column of up to 88rem with a fluid gutter (1rem to 3rem). Vertical rhythm follows the six-step space scale; sections are separated by 6.5rem. Homepage sections use a 12-column grid with display headings spanning about nine columns and ledes in the last four.

The signature arrangement is the pinned window: from 1000px the destination page splits 48/52, the framed photograph sticky beside the list at the viewport's height under the header, with a trip line under it; below 1000px the photograph becomes a 4:3 landscape window at the top. My Trip repeats the idea at smaller scale (a 12rem sticky window beside each place's items from 700px) and the trip details builder pins the trip sheet in a 22rem column from 1100px.

The header is fixed at 64px (header-h, 4rem) because the homepage wall and the window flight measure against it; anything sticky offsets from header-h plus 1.25rem. Photographs default to 4:3. Activity tiles fill an auto-fill grid with a 16.5rem minimum. Ledger rows switch from thumbnail-over-text on phones to a three-column thumbnail / text / price-and-Add row from 900px. Touch targets are at least 2.75rem (44px).

## Elevation & Depth

Flat, layered by tone. On the page, surfaces sit in two steps (Paper White for the page, Raised Stone for mattes, sheets, panels and the things-to-do band); sections set apart drop into black bands with their own raised step (Raised Black) and, for the footer, Deepest Black. Surfaces separate by rules, not shadows. A faint inset line (1px at 6% black) sits inside every photograph so its edge holds against the raised matte. Shadows appear only on elements that float over the page for a moment, always in Shadow (black at 18%, 40% inside black bands), as soft negative-spread drops below the element.

### Shadow Vocabulary
- **Menu drop** (`box-shadow: 0 24px 40px -28px var(--shadow)`): the phone menu panel opened below the header.
- **Flight lift** (`box-shadow: 0 18px 44px -26px var(--shadow)`): under the photograph while it flies between pages.
- **Floating bar** (`box-shadow: inset 0 0 0 1px var(--yours-rule), 0 14px 30px -12px var(--shadow)`): the destination page's fixed trip bar on phones, a Raised Black panel framed in Oxblood Hairline.

### Named Rules
**The Flat Paper Rule.** Nothing on the page casts a shadow at rest. Only an overlay that floats over content may, using the soft drops above.

## Shapes

Square by default. Windows, tiles, sheets, panels, nav frames and the trip link have no radius. Form fields, choice options and steppers take a barely-softened 2px corner. The pill (999px) is reserved for actions: buttons, the Add toggle and the reorder buttons. Radios are circles, checkboxes 2px squares; the chapter rail's markers are square.

The window is the recurring form: a 1px Hairline frame, a 6px Raised Stone matte, the photograph, then the caption. The current nav link repeats it as a doubled frame (Hairline border with an inset Paper White ring and an inner Graphite line), and the My Trip link in the header is itself a small oxblood-framed window holding thumbnails of the latest choices.

## Components

### Buttons
Quiet black pills that turn oxblood.
- **Shape:** full pill (999px), 1px black border, at least 2.9rem high.
- **Primary:** Black ground, Paper White text, body-small size with 0.04em tracking, 0.7rem by 1.25rem padding. An optional arrow nudges 3px right on hover.
- **Hover / Active:** ground and border ease to Deep Oxblood with Cream text over 240ms (on the next-step panel, a black band, to Oxblood); pressing drops the button 1px.
- **Ghost:** transparent with black border and text; hover fills Raised Stone.
- **Text actions:** "Remove" and similar secondary actions are underlined Graphite text buttons with a Hairline underline that turns black on hover.

### The Add toggle (signature)
The one control the whole journey turns on.
- **Shape:** pill, 1px black border, 2.75rem high.
- **Off:** transparent, black text, a drawn plus; hover fills Raised Stone.
- **On (aria-pressed):** Oxblood ground and border, Cream text; hover deepens to Deep Oxblood; the plus folds into a check over 160ms. The row's thumbnail, tile frame or homepage pick frame turns Oxblood to match.

### Windows (signature)
- **Frame:** 1px Hairline border, 6px Raised Stone matte, no radius.
- **Hover / Focus:** the frame takes Oxblood Hairline; focus adds a 2px Oxblood outline offset 4px.
- **Caption:** small-caps labels in a row beneath: place and light on the left, "Photograph by …" on the right. Catalogue images are captioned as the catalogue's ("Photo from the catalogue's listing"); places without any photograph say so. Credits laid over an image sit on Paper White at 90% in Graphite.
- **Catalogue photographs** are slightly desaturated (saturate 0.86, contrast 0.97) so they sit quieter than curated photographs.

### Activity tiles and ledger rows
- **Tile:** framed 4:3 catalogue photo on a Raised Stone frame, place in Pewter, name in the serif title, then a soft-ruled foot with the price (tabular, with a small-caps "indicative") and a small Add. Hover turns the frame Oxblood Hairline and scales the photo 3%; a chosen tile's frame is Oxblood.
- **Ledger row:** list opens with a black rule; rows divide with Hairlines; framed thumbnail (Oxblood frame when chosen), serif name, Graphite lede, a "Details from the catalogue" disclosure, and price over Add on the right.

### Almanac
Twelve months as short columns topped with a 3px rule; best months take an Oxblood rule with black figures, the rest stay Soft Hairline with Pewter figures. A small-caps Pewter row label sits to the left, the catalogue's own words beneath in Graphite. The mini variant marks a picked month with a black rule; a picked month that is also a best month takes Deep Oxblood with a black tick above.

### Trip sheet and My Trip
A Raised Stone sheet with a 1px Hairline border (on the homepage's raised things-to-do band it sits back on Paper White), a heading over an Oxblood Hairline rule, places in the serif, and rows of thumbnail (on Paper White), name and indicative price divided by Soft Hairlines. Rows enter and leave by collapsing their height. My Trip adds the route (Oxblood order numerals on numbered stops in a horizontally scrolling strip under a black rule), per-place groups with a sticky window, a headline-size place name and Oxblood group numerals, pill reorder buttons, and the next-step panel: a black band in Raised Black with a 3px Oxblood top edge, Band Ash labels over band Hairline rules, Band White text and a Band White primary button that turns Oxblood with Cream text on hover.

### Inputs / Fields
- **Style:** Paper White ground, black text, 1px Hairline border, 2px radius, 3.1rem high, text never below 16px. The destinations filter bar is itself Raised Stone.
- **Hover / Focus:** border darkens to Pewter on hover; focus turns it black with a 2px black outline.
- **Error:** Brick border and a Brick message led by a small square error mark; the error summary is Brick-bordered on a 6% Brick tint over Paper White.
- **Choices:** large ruled options (3.3rem) with a circular Pewter mark; checked options take a black border and a 5% black tint, the mark filling black with a Paper White ring.

### Navigation
- **Header (the lintel):** Paper White, 64px, a 3px Oxblood rule on top and a Soft Hairline below; the brand's window mark rotates 90° on hover.
- **Links:** body-small in Graphite inside a transparent 1px frame; hover turns the text black and shows a Soft Hairline frame; the current page takes the doubled window frame in black text.
- **My Trip link:** a small window framed in Oxblood Hairline with up to three thumbnails and an Oxblood count in Cream figures; hover and current fill Raised Stone and the frame turns full Oxblood.
- **Phones (below 760px):** links collapse into a "Menu" disclosure (Hairline-bordered; black with Paper White text when open) that opens a Raised Stone panel under the header with large serif links, a small Oxblood square beside the current page and a 3px Oxblood rule below. The destination page's fixed trip bar turns into a black band (Raised Black, Band White text) with its link in Oxblood Tint over an Oxblood underline.
- **Footer (the sill):** a black band on Deepest Black with an Oxblood Hairline across its top, Band Silver text and Band White links; a serif Band White closing line, three promises (adding is not booking, prices are indicative, no payment here) each under a band Hairline, then Band Ash small-caps column heads over links and every destination in Band Silver serif columns, divided by band Soft Hairlines.

## Do's and Don'ts

### Do:
- **Do** frame every photograph of a place as a window: 1px Hairline, 6px Raised Stone matte, small-caps caption beneath.
- **Do** credit curated photographs ("Photograph by …") and label catalogue photographs as the catalogue's.
- **Do** keep the header at header-h (64px) and offset sticky elements from it; the wall and the window flight depend on it.
- **Do** label every price as indicative, in the place's own currency, with tabular figures.
- **Do** separate content with hairline rules and open ledgers with a black rule.
- **Do** keep every text pair at WCAG AA on its own surface; Pewter is the quietest text colour on the page (5.3:1 on Paper White, 4.8:1 on Raised Stone) and Band Ash inside black bands (6.2:1 on black, 5.6:1 on Raised Black).
- **Do** set a section apart by turning it into a black band through the band block's role overrides, never by hand-picking dark values.
- **Do** set place and activity names in Fraunces, and controls and instructions in Instrument Sans.
- **Do** keep touch targets at least 2.75rem and give every motion a reduced-motion version.

### Don't:
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** add any payment UI: no Pay button, card field, checkout or copy implying online payment.
- **Don't** round windows, tiles, sheets or panels; the pill is for actions only.
- **Don't** add shadows to anything at rest, or bring in any hue beyond black, white, grey, oxblood, the homepage wall's cream and the photographs.
- **Don't** show an AI-generated image as a photograph of a real place, or invent testimonials, reviews or urgency.
- **Don't** use oxblood for headings, body text or decorative fills, or for anything that is neither the visitor's nor a house detail; inside black bands never set full oxblood as text or put cream on Oxblood Tint; keep cream to the homepage wall and type on oxblood; keep Brick to form errors.
