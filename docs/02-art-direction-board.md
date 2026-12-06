# Art direction board: A World of Windows

## The idea in one line
Each destination is a window the visitor can step through. The homepage is a wall of a few windows, each showing a real place in quiet early or late light, framed with a thin rule and a typeset label; stepping through carries the same view onto the destination page.

## The set
Thirty-two candidates were reviewed on a contact sheet (`docs/assets/candidates-batch1.json`, `-batch2.json`, `-batch3.json`). Sixteen were downloaded at full resolution into `assets/source/` with their provenance in `assets/source/PROVENANCE.md`. The ones used on the homepage share four properties: soft or low directional light (dawn, dusk, mist, overcast), a muted natural palette, depth with a foreground, and a calm area of sky, water or wall. Saturated sunsets (Wat Arun, Hagia Sophia, Phi Phi viewpoint), midday postcard frames (Tanah Lot, Oia daytime) and drone views were rejected because they do not sit together and leave no room for type.

Palette drawn from the set: dawn sand `#d9c3a3`, mist blue `#9fb3bd`, dusk mauve `#b48a8e`, deep ink `#14191e`, paper `#f4f0e8`. Interface colour stays with ink on paper and paper on ink; one warm accent `#c79a4a` marks the trip selection only.

## Hero: one dominant window, two supporting
| Slot | Destination (database slug) | File | Light | Why this one |
|---|---|---|---|---|
| Dominant | Türkiye (`turkey`) | tr-cappadocia-dawn.jpg, 3840x2560 | Dawn, November | Depth from the valley floor to the balloons, pale sky across the top third for the label, warm without being saturated. The valley reads as a place you look down into, which is the window idea. |
| Supporting, upper | Switzerland (`switzerland`) | ch-lucerne-mist.jpg, 3840x2560 | Mist, morning | Cool counterpoint to the warm dominant; mirror water and layered ridges; nearly half the frame is calm. |
| Supporting, lower | Vietnam (`vietnam`) | vn-halong-dawn.jpg, 3840x5114 portrait | Dawn, 06:37 | Portrait format suits a tall lower slot; apricot-grey sky ties the warm and cool windows together. |

Desktop opening composition: paper column on the left (brand label, headline, one sentence, Explore destinations), dominant window filling the right two-thirds of the viewport height, the two supporting windows stacked in a narrow column between. Labels sit on the paper, not on the photograph, so no scrim is needed. Mobile composition: headline first, then the dominant window at 4:5 from the focal-point crop, then the two supporting windows side by side at 4:5, then the CTA. Nothing scales down from desktop; the crops are generated per orientation.

## Featured six
| Hierarchy | Destination | File | Light | Crop note |
|---|---|---|---|---|
| Large, tall | Greece (`greece`) | gr-meteora-dusk.jpg, 3840x5376 | Dusk haze | Monastery mid-frame; keep the pink sky above it. |
| Wide | Japan (`japan`) | jp-kiyomizu-dusk.jpg, 3840x2560 | Dusk | Pagoda left of centre; focal 0.4, 0.5. |
| Wide | Bali (`bali`) | id-tegalalang-overcast.jpg, 3840x2560 | Overcast | Terraces fill the frame; any crop holds. |
| Medium | Dubai (`dubai`) | ae-creek-abra.jpg, 5505x3670 | Sunset haze | Keep the abra and the far shore; people in the boat are small and unidentifiable. |
| Medium | Thailand (`thailand`) | th-phangnga-dusk.jpg, 6720x4480 | Dusk | Dark; label sits on paper beneath, not on the image. |
| Medium | Singapore (`singapore`) | sg-marinabay-bluehour.jpg, 3840x2560 | Blue hour | Shot at ISO 8000; check noise at the 2000px variant before final. |

Reserve, already downloaded with provenance: Jordan (jo-petra-siq), Morocco (ma-ergchebbi-dawn), Vietnam dusk (vn-halong-dusk), Türkiye Istanbul (tr-bosphorus-haze), Dubai dunes (ae-dunes-dusk), Switzerland Grindelwald (ch-grindelwald-film).

## Type
- Display: Fraunces (variable, optical size axis), used light at large sizes for headlines and in small caps for window labels. Chosen for the slight warmth and the way its optical sizes keep small labels crisp and large headlines airy.
- Text: Instrument Sans (variable) for body, navigation and buttons.
- Both self-hosted from Fontsource; no third-party font requests.
- Window label: small caps, letterspaced, two lines: the place and the country; a hairline rule above. Example: `Göreme · Türkiye`.
- Headline sizes are fluid (clamp) so the opening frame fits the viewport without wrapping into the window.

## Windows as a component
A window is a `<figure>`: a 1px ink rule at 24% opacity, a 6px paper matte, the photograph inside with its own aspect ratio per breakpoint, and a label below. The image carries `transition:name="window-<slug>"` so the same element moves to the destination page. On hover with a fine pointer, the image shifts up to 2% toward the pointer and returns on leave; on touch, a tap navigates. Keyboard focus shows a 2px ink outline outside the rule.

## Motion
- Scene: the hero is pinned for one extra viewport of scroll. Scrubbing moves the three windows from the opening composition into a single wide row at the top of the viewport, fades the headline out and the proposition text in. Scrub is reversible by scrolling back; every link stays clickable throughout.
- Reduced motion, touch devices under 900px, and no-JavaScript: no pin; the opening composition is followed by the proposition text as a normal block.
- Enter a destination: view transition on the window image only; everything else cross-fades over 240ms.
- Add to My Trip: GSAP Flip of the activity's thumbnail into the header count, 420ms, ease power3.inOut, skipped under reduced motion.

## Weak or missing
- No usable Uluwatu frame without a prominent person; Bali uses the terraces.
- Singapore street-level frames are hard-lit; the bay at blue hour is used instead.
- No approved photograph of the company, its people or its office, and none will be invented.
- Catalogue images in the database (Cloudinary activity photos, atlasdore.com country files) have no provenance record; they appear only on activity listings, labelled as catalogue images, until replaced.

## Open questions
- Is Türkiye the right dominant window commercially, or should Dubai lead?
- Should Jordan or Morocco replace Singapore in the featured six?
- Video: none selected; is a short loop for the dominant window wanted at all?
