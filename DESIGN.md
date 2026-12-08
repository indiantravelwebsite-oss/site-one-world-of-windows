---
name: Site One
description: Real photographs of real places, framed as windows on paper; a person, not a checkout, at the end.
colors:
  paper: "#f4f0e8"
  paper-2: "#ebe5da"
  ink: "#14191e"
  ink-2: "#3a4148"
  ink-3: "#6b7279"
  rule: "rgb(20 25 30 / 0.24)"
  rule-soft: "rgb(20 25 30 / 0.12)"
  accent: "#c79a4a"
  error: "#9a3324"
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
    backgroundColor: "{colors.ink-2}"
    textColor: "{colors.paper}"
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
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  window-frame:
    backgroundColor: "{colors.paper}"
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
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
---

# Design System: Site One

## Overview

**Creative North Star: "The Framed Window"**

Every page is a sheet of warm paper written in ink, and every real place on it is a photograph set into a window: a 1px rule, a 6px paper matte, the picture, and a small-caps caption beneath naming the place, the light and the photographer. The photographs carry all the colour. The paper, ink and hairline rules stay quiet so the places read as views, not advertisements. The homepage established this world and binds every other page.

The system is editorial and ledger-like rather than app-like. Content runs in columns divided by hairline rules; lists are ruled ledgers (an ink rule on top, soft rules between rows); numbers are tabular. Depth is almost absent: surfaces are flat paper, and the only lift is for things that float over the page for a moment. Motion is about windows: a photograph that flies from the homepage into the destination page's pinned window, a matte that falls away as a window opens, frames that ink in under the pointer.

The voice of the surface is plain and honest. Prices are always labelled indicative, catalogue photographs are always labelled as the catalogue's, and there is no payment UI anywhere.

**Key Characteristics:**
- Warm paper ground, cool near-black ink, one hairline rule weight.
- Photographs framed as windows: 1px rule, 6px matte, small-caps caption.
- Fraunces (variable, optical sizes) for names and headings; Instrument Sans for reading and controls.
- Square frames and panels; pill shape reserved for actions.
- Flat at rest; ledgers and rules instead of cards and shadows.

## Colors

A two-tone paper-and-ink palette; colour belongs to the photographs.

### Primary
- **Window Ink** (ink): all text, primary buttons, the pressed Add toggle, the 3px header lintel, ledger top rules, the footer ground, focus outlines and text selection.

### Tertiary
- **Almanac Brass** (accent): only the picked-month marker in the mini almanac. It is not a brand colour and must not spread to buttons, links or surfaces.

### Neutral
- **Warm Paper** (paper): the page ground, window mattes, field and option backgrounds, the header.
- **Shaded Paper** (paper-2): hover fills for ghost controls, empty photograph placeholders, the scrollbar track.
- **Graphite** (ink-2): secondary text, ledes, captions and inactive nav links.
- **Slate** (ink-3): tertiary text: counts, country names, hints, "indicative" notes.
- **Hairline** (rule): the 1px frame of every window, tile and field; dividers between ledger rows.
- **Soft Hairline** (rule-soft): lighter dividers inside sheets and lists, the header's bottom edge, unmarked almanac months.
- **Oxide** (error): form errors only, on the trip details builder (border, message and a 6% tint for the error summary).

### Named Rules
**The Photographs Carry the Colour Rule.** Interface colour is paper and ink. No tinted panels, gradients or brand hues compete with a photograph.

**The Inverted Sill Rule.** Ink becomes the ground in exactly two places: the footer, and a selected state (pressed Add, current My Trip link, open phone menu button). Paper text on ink, never a third colour.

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

Flat. Surfaces are paper at rest and separate by rules, not shadows. A faint inset hairline (1px at 6% black) sits inside every photograph so light images keep an edge. Shadows appear only on elements that float over the page for a moment, and always as soft, negative-spread drops below the element.

### Shadow Vocabulary
- **Menu drop** (`box-shadow: 0 24px 40px -28px rgb(20 25 30 / 0.45)`): the phone menu panel opened below the header.
- **Flight lift** (`box-shadow: 0 18px 44px -26px rgb(20 25 30 / 0.5)`): under the photograph while it flies between pages.
- **Floating bar** (`box-shadow: 0 14px 30px -16px rgb(20 25 30 / 0.6)`): the destination page's fixed trip bar on phones.

### Named Rules
**The Flat Paper Rule.** Nothing on the page casts a shadow at rest. Only an overlay that floats over content may, using the soft drops above.

## Shapes

Square by default. Windows, tiles, sheets, panels, nav frames and the trip link have no radius. Form fields, choice options and steppers take a barely-softened 2px corner. The pill (999px) is reserved for actions: buttons, the Add toggle and the reorder buttons. Radios are circles, checkboxes 2px squares; the chapter rail's markers are square.

The window is the recurring form: a 1px Hairline frame, a 6px paper matte, the photograph, then the caption. The current nav link repeats it as a doubled frame (ink border with an inset paper ring and an inner hairline), and the My Trip link in the header is itself a small window holding thumbnails of the latest choices.

## Components

### Buttons
Quiet ink pills.
- **Shape:** full pill (999px), 1px ink border, at least 2.9rem high.
- **Primary:** Window Ink ground, paper text, body-small size with 0.04em tracking, 0.7rem by 1.25rem padding. An optional arrow nudges 3px right on hover.
- **Hover / Active:** ground eases to Graphite over 240ms; pressing drops the button 1px.
- **Ghost:** transparent with ink border and text; hover fills Shaded Paper.
- **Text actions:** "Remove" and similar secondary actions are underlined text buttons with a Hairline underline that inks on hover.

### The Add toggle (signature)
The one control the whole journey turns on.
- **Shape:** pill, 1px ink border, 2.75rem high.
- **Off:** transparent, ink text, a drawn plus; hover fills Shaded Paper.
- **On (aria-pressed):** ink ground, paper text; the plus folds into a check over 160ms. The row's thumbnail or tile frame inks to match.

### Windows (signature)
- **Frame:** 1px Hairline border, 6px paper matte, no radius.
- **Hover / Focus:** the frame inks; focus adds a 2px ink outline offset 4px.
- **Caption:** small-caps labels in a row beneath: place and light on the left, "Photograph by …" on the right. Catalogue images are captioned as the catalogue's ("Photo from the catalogue's listing"); places without any photograph say so.
- **Catalogue photographs** are slightly desaturated (saturate 0.86, contrast 0.97) so they sit quieter than curated photographs.

### Activity tiles and ledger rows
- **Tile:** framed 4:3 catalogue photo, place in Slate, name in the serif title, then a soft-ruled foot with the price (tabular, with a small-caps "indicative") and a small Add. Hover inks the frame and scales the photo 3%.
- **Ledger row:** list opens with an ink rule; rows divide with Hairlines; framed thumbnail, serif name, Graphite lede, a "Details from the catalogue" disclosure, and price over Add on the right.

### Almanac
Twelve months as short columns topped with a 3px rule; best months are inked, the rest stay Soft Hairline. A small-caps row label sits to the left, the catalogue's own words beneath. The mini variant marks a picked month in Almanac Brass.

### Trip sheet and My Trip
A paper sheet with a 1px Hairline border, a heading over an ink rule, places in the serif, and rows of thumbnail, name and indicative price divided by Soft Hairlines. Rows enter and leave by collapsing their height. My Trip adds the route (numbered stops in a horizontally scrolling strip) and per-place groups with a sticky window, a headline-size place name and pill reorder buttons.

### Inputs / Fields
- **Style:** paper ground, 1px Hairline border, 2px radius, 3.1rem high, text never below 16px.
- **Hover / Focus:** border darkens to Slate on hover; focus turns it ink with a 2px ink outline.
- **Error:** Oxide border and an Oxide message led by a small square error mark; the error summary is Oxide-bordered on a 6% Oxide tint.
- **Choices:** large ruled options (3.3rem) with a circular mark; checked options take an ink border and a 5% ink tint.

### Navigation
- **Header (the lintel):** paper, 64px, a 3px ink rule on top and a Soft Hairline below; the brand's window mark rotates 90° on hover.
- **Links:** body-small in Graphite inside a transparent 1px frame; hover shows a Soft Hairline frame; the current page takes the doubled window frame.
- **My Trip link:** an ink-bordered small window with up to three thumbnails and an ink count; ink ground when current.
- **Phones (below 760px):** links collapse into a "Menu" disclosure that opens a paper panel under the header with large serif links and an ink rule below.
- **Footer (the sill):** ink ground, a serif closing line, three promises (adding is not booking, prices are indicative, no payment here), then links and every destination in serif columns.

## Do's and Don'ts

### Do:
- **Do** frame every photograph of a place as a window: 1px Hairline, 6px paper matte, small-caps caption beneath.
- **Do** credit curated photographs ("Photograph by …") and label catalogue photographs as the catalogue's.
- **Do** keep the header at header-h (64px) and offset sticky elements from it; the wall and the window flight depend on it.
- **Do** label every price as indicative, in the place's own currency, with tabular figures.
- **Do** separate content with hairline rules and open ledgers with an ink rule.
- **Do** set place and activity names in Fraunces, and controls and instructions in Instrument Sans.
- **Do** keep touch targets at least 2.75rem and give every motion a reduced-motion version.

### Don't:
- **Don't** put a label, kicker or eyebrow above a heading.
- **Don't** add any payment UI: no Pay button, card field, checkout or copy implying online payment.
- **Don't** round windows, tiles, sheets or panels; the pill is for actions only.
- **Don't** add shadows to anything at rest, or use colour outside paper, ink and the photographs.
- **Don't** show an AI-generated image as a photograph of a real place, or invent testimonials, reviews or urgency.
- **Don't** let Almanac Brass or Oxide spread beyond the almanac pick and form errors.
