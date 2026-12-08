---
name: Site One
description: Real photographs of real places, framed as windows at night; a person, not a checkout, at the end.
colors:
  paper: "#0e121b"
  paper-2: "#161b27"
  paper-3: "#090c13"
  ink: "#ebe3d2"
  ink-2: "#c7bfae"
  ink-3: "#9c9584"
  rule: "rgb(235 227 210 / 0.2)"
  rule-soft: "rgb(235 227 210 / 0.1)"
  brass: "#c29a5b"
  brass-hi: "#dcb877"
  brass-rule: "rgb(194 154 91 / 0.55)"
  on-brass: "#0e121b"
  shadow: "rgb(0 0 0 / 0.55)"
  error: "#e8907c"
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
    backgroundColor: "{colors.brass-hi}"
    textColor: "{colors.on-brass}"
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
    backgroundColor: "{colors.brass}"
    textColor: "{colors.on-brass}"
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
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink-2}"
---

# Design System: Site One

## Overview

**Creative North Star: "The Framed Window"**

Every page is a room at night (the palette is called Nocturne): a midnight ground, type in ivory, and every real place on it a photograph set into a window: a 1px rule, a 6px raised matte, the picture, and a small-caps caption beneath naming the place, the light and the photographer. The photographs are the light in the room and carry all the saturated colour. The midnight grounds, ivory type and hairline rules stay quiet so the places read as views, not advertisements; brass is kept for what is yours. The homepage established this world and binds every other page.

The system is editorial and ledger-like rather than app-like. Content runs in columns divided by hairline rules; lists are ruled ledgers (an ivory rule on top, soft rules between rows); numbers are tabular. Depth is almost absent: surfaces are flat, set apart by three tones of midnight, and the only lift is for things that float over the page for a moment. Motion is about windows: a photograph that flies from the homepage into the destination page's pinned window, a matte that falls away as a window opens, frames that warm to brass under the pointer.

The voice of the surface is plain and honest. Prices are always labelled indicative, catalogue photographs are always labelled as the catalogue's, and there is no payment UI anywhere.

**Key Characteristics:**
- Midnight ground with a raised and a deepest tone, ivory type, one hairline rule weight; brass for what is yours.
- Photographs framed as windows: 1px rule, 6px matte, small-caps caption.
- Fraunces (variable, optical sizes) for names and headings; Instrument Sans for reading and controls.
- Square frames and panels; pill shape reserved for actions.
- Flat at rest; ledgers and rules instead of cards and shadows.

## Colors

Nocturne: a dark, warm-neutral palette of midnight grounds and ivory type, with one metal, brass, for what belongs to the visitor; the photographs hold every saturated colour. Every text pair passes WCAG AA (Ivory 14.7:1, Parchment 10.3:1, Ash 6.3:1 and Brass 7.2:1 on the ground; Ash 5.8:1 on raised surfaces). The page declares `color-scheme: dark` and a midnight theme colour; the favicon is a midnight square with a brass window frame.

### Primary
- **Ivory** (ink): headings, body and primary controls. Primary buttons, the open phone Menu button and the skip link are ivory pills or blocks with midnight text; checked choices and checkboxes fill ivory; ledgers and the My Trip route open with an ivory rule; field focus is an ivory border and outline.

### Secondary
- **Brass** (brass): what is yours. The trip count on the My Trip link, the pressed Add toggle, the frame of a chosen tile or thumbnail, the order numerals on My Trip, best months in the almanac, the Send step on How it works, done marks on the trip details rail. It is also the house fitting: the 3px header lintel, the footer's column heads, the phone menu panel's 3px base rule, the next-step panel's 3px top edge, and text selection (midnight text on brass).
- **Lit Brass** (brass-hi): brass under the pointer (primary-button hover, pressed-Add hover), the focus ring on every control, the "Send" tag and the phone trip bar's link, and a picked best month in the mini almanac.
- **Brass Hairline** (brass-rule): the hover frame on windows, tiles and wall photographs; the My Trip link's resting frame; the footer's top hairline and its promise rules; the trip sheet's heading rule; the phone trip bar's inner frame.
- **On Brass** (on-brass): midnight text on any brass or Lit Brass fill.

### Neutral
- **Midnight** (paper): the page ground, the header, fields, choice options, the inset ring inside the current nav link's doubled frame, and photograph wells inside raised sheets.
- **Raised Midnight** (paper-2): one step up. Window mattes and mounts, tile frames, thumbnail frames, empty photograph placeholders, the homepage "things to do" band, the trip sheet, the My Trip next-step panel, the planner lane on How it works, the phone trip bar, the open phone menu panel, hover fills for ghost controls and the Add toggle, the scrollbar track.
- **Deep Midnight** (paper-3): the deepest tone, used only for the footer.
- **Parchment** (ink-2): secondary text, ledes, captions, inactive nav links, footer body text, and the inner line of the current nav link's doubled frame.
- **Ash** (ink-3): the quietest text: counts, country names, hints, "indicative" notes, almanac labels and off months, the footer's base line; also the scrollbar thumb and field hover borders.
- **Hairline** (rule, ivory at 20%): the 1px frame of every window, tile and field; dividers between ledger rows.
- **Soft Hairline** (rule-soft, ivory at 10%): lighter dividers inside sheets, lists and the footer, the header's bottom edge, unmarked almanac months.
- **Night Shadow** (shadow, black at 55%): the only shadow colour, used by the floating drops in Elevation & Depth.
- **Coral** (error): form errors only, on the trip details builder (border, message, a 6% tint over midnight for the error summary).

### Named Rules
**The Photographs Are the Light Rule.** The photographs are the only saturated colour on the page. The interface is midnight, ivory and brass: no tinted panels, gradients or new hues compete with a photograph.

**The Brass Means Yours Rule.** Brass marks what the visitor has chosen or owns (trip count, pressed Add, chosen frames, order numerals, best months, the Send step, the My Trip link's frame) and the house fittings (lintel, footer hairline and labels, menu base rule, hover frames, primary hover, focus, selection). It is never a heading colour, a body text colour or a decorative fill.

## Typography

**Display Font:** Fraunces Variable (with Iowan Old Style, Palatino Linotype, Georgia)
**Body Font:** Instrument Sans Variable (with Helvetica Neue, Arial)
**Label Font:** Fraunces in all-small-caps at optical size 14

**Character:** A soft, high-contrast old-style serif for places and headings, tuned with optical size and the SOFT axis, over a plain grotesque for reading and controls. Names of places and activities are always in the serif; instructions and controls in the sans.

### Hierarchy
- **Display** (380, step 4, line-height 1.05, -0.01em): page titles; destination names at roughly 88px on desktop. The homepage's hero lines go larger (up to 8.4rem at weight 330, opsz 144) and are the homepage's own.
- **Headline** (380, step 3): section headings such as "15 things to do", place names in My Trip groups, the footer's closing line.
- **Title** (400, step 1, opsz 24, line-height 1.2): activity names, window place names, route stops, ledger entries.
- **Body** (400, step 0, line-height 1.5): reading text in measures of 40 to 64ch. Ledes switch to the serif at step 1, weight 350, in Parchment.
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

Flat, layered by tone. Surfaces sit in three midnight steps (Deep Midnight for the footer, Midnight for the page, Raised Midnight for mattes, sheets and panels) and separate by rules, not shadows. A faint inset line (1px at 22% black) sits inside every photograph so its edge holds against the raised matte. Shadows appear only on elements that float over the page for a moment, always in Night Shadow, as soft negative-spread drops below the element.

### Shadow Vocabulary
- **Menu drop** (`box-shadow: 0 24px 40px -28px var(--shadow)`): the phone menu panel opened below the header.
- **Flight lift** (`box-shadow: 0 18px 44px -26px var(--shadow)`): under the photograph while it flies between pages.
- **Floating bar** (`box-shadow: inset 0 0 0 1px var(--brass-rule), 0 14px 30px -12px var(--shadow)`): the destination page's fixed trip bar on phones, a raised panel framed in Brass Hairline.

### Named Rules
**The Flat Paper Rule.** Nothing on the page casts a shadow at rest. Only an overlay that floats over content may, using the soft drops above.

## Shapes

Square by default. Windows, tiles, sheets, panels, nav frames and the trip link have no radius. Form fields, choice options and steppers take a barely-softened 2px corner. The pill (999px) is reserved for actions: buttons, the Add toggle and the reorder buttons. Radios are circles, checkboxes 2px squares; the chapter rail's markers are square.

The window is the recurring form: a 1px Hairline frame, a 6px Raised Midnight matte, the photograph, then the caption. The current nav link repeats it as a doubled frame (Hairline border with an inset Midnight ring and an inner Parchment line), and the My Trip link in the header is itself a small brass-framed window holding thumbnails of the latest choices.

## Components

### Buttons
Quiet ivory pills that warm to brass.
- **Shape:** full pill (999px), 1px ivory border, at least 2.9rem high.
- **Primary:** Ivory ground, midnight text, body-small size with 0.04em tracking, 0.7rem by 1.25rem padding. An optional arrow nudges 3px right on hover.
- **Hover / Active:** ground and border ease to Lit Brass with On Brass text over 240ms; pressing drops the button 1px.
- **Ghost:** transparent with ivory border and text; hover fills Raised Midnight.
- **Text actions:** "Remove" and similar secondary actions are underlined Parchment text buttons with a Hairline underline that turns ivory on hover.

### The Add toggle (signature)
The one control the whole journey turns on.
- **Shape:** pill, 1px ivory border, 2.75rem high.
- **Off:** transparent, ivory text, a drawn plus; hover fills Raised Midnight.
- **On (aria-pressed):** Brass ground and border, On Brass text; hover lifts to Lit Brass; the plus folds into a check over 160ms. The row's thumbnail or tile frame turns Brass to match.

### Windows (signature)
- **Frame:** 1px Hairline border, 6px Raised Midnight matte, no radius.
- **Hover / Focus:** the frame warms to Brass Hairline; focus adds a 2px Lit Brass outline offset 4px.
- **Caption:** small-caps labels in a row beneath: place and light on the left, "Photograph by …" on the right. Catalogue images are captioned as the catalogue's ("Photo from the catalogue's listing"); places without any photograph say so. Credits laid over an image sit on midnight at 86%.
- **Catalogue photographs** are slightly desaturated (saturate 0.86, contrast 0.97) so they sit quieter than curated photographs.

### Activity tiles and ledger rows
- **Tile:** framed 4:3 catalogue photo on a Raised Midnight frame, place in Ash, name in the serif title, then a soft-ruled foot with the price (tabular, with a small-caps "indicative") and a small Add. Hover warms the frame to Brass Hairline and scales the photo 3%; a chosen tile's frame is Brass.
- **Ledger row:** list opens with an ivory rule; rows divide with Hairlines; framed thumbnail (Brass frame when chosen), serif name, Parchment lede, a "Details from the catalogue" disclosure, and price over Add on the right.

### Almanac
Twelve months as short columns topped with a 3px rule; best months take a Brass rule with ivory figures, the rest stay Soft Hairline with Ash figures. A small-caps Ash row label sits to the left, the catalogue's own words beneath in Parchment. The mini variant marks a picked month with an ivory rule; a picked month that is also a best month takes Lit Brass with an ivory tick above.

### Trip sheet and My Trip
A Raised Midnight sheet with a 1px Hairline border, a heading over a Brass Hairline rule, places in the serif, and rows of thumbnail (on Midnight), name and indicative price divided by Soft Hairlines. Rows enter and leave by collapsing their height. My Trip adds the route (Brass order numerals on numbered stops in a horizontally scrolling strip under an ivory rule), per-place groups with a sticky window, a headline-size place name and Brass group numerals, pill reorder buttons, and the next-step panel: Raised Midnight with a 3px Brass top edge, Ash labels over Hairline rules, Parchment text and an ivory primary button.

### Inputs / Fields
- **Style:** Midnight ground, ivory text, 1px Hairline border, 2px radius, 3.1rem high, text never below 16px. The destinations filter bar's fields sit on Raised Midnight.
- **Hover / Focus:** border lifts to Ash on hover; focus turns it ivory with a 2px ivory outline.
- **Error:** Coral border and a Coral message led by a small square error mark; the error summary is Coral-bordered on a 6% Coral tint over Midnight.
- **Choices:** large ruled options (3.3rem) with a circular Ash mark; checked options take an ivory border and a 5% ivory tint, the mark filling ivory with a midnight ring.

### Navigation
- **Header (the lintel):** Midnight, 64px, a 3px Brass rule on top and a Soft Hairline below; the brand's window mark rotates 90° on hover.
- **Links:** body-small in Parchment inside a transparent 1px frame; hover turns the text ivory and shows a Soft Hairline frame; the current page takes the doubled window frame in ivory text.
- **My Trip link:** a small window framed in Brass Hairline with up to three thumbnails and a Brass count in midnight figures; hover and current fill Raised Midnight and the frame turns full Brass.
- **Phones (below 760px):** links collapse into a "Menu" disclosure (Hairline-bordered; ivory with midnight text when open) that opens a Raised Midnight panel under the header with large serif links, a small Brass square beside the current page and a 3px Brass rule below.
- **Footer (the sill):** Deep Midnight ground with a Brass Hairline across its top, Parchment text and ivory links; a serif ivory closing line, three promises (adding is not booking, prices are indicative, no payment here) each under a Brass Hairline, then Brass small-caps column heads over links and every destination in Parchment serif columns, divided by Soft Hairlines.

## Do's and Don'ts

### Do:
- **Do** frame every photograph of a place as a window: 1px Hairline, 6px Raised Midnight matte, small-caps caption beneath.
- **Do** credit curated photographs ("Photograph by …") and label catalogue photographs as the catalogue's.
- **Do** keep the header at header-h (64px) and offset sticky elements from it; the wall and the window flight depend on it.
- **Do** label every price as indicative, in the place's own currency, with tabular figures.
- **Do** separate content with hairline rules and open ledgers with an ivory rule.
- **Do** keep every text pair at WCAG AA on its own surface; Ash is the quietest text colour (6.3:1 on Midnight, 5.8:1 on Raised Midnight).
- **Do** set place and activity names in Fraunces, and controls and instructions in Instrument Sans.
- **Do** keep touch targets at least 2.75rem and give every motion a reduced-motion version.

### Don't:
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** add any payment UI: no Pay button, card field, checkout or copy implying online payment.
- **Don't** round windows, tiles, sheets or panels; the pill is for actions only.
- **Don't** add shadows to anything at rest, or bring in any hue beyond midnight, ivory, brass and the photographs.
- **Don't** show an AI-generated image as a photograph of a real place, or invent testimonials, reviews or urgency.
- **Don't** use brass for headings, body text or decorative fills, or for anything that is neither the visitor's nor a house fitting; keep Coral to form errors.
