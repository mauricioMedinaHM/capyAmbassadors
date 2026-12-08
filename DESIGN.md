---
name: Capy Ambassador credential
description: A one-page generator that draws a black and white manga credential for Capy ambassadors, in capy.ai's own visual language.
colors:
  ink: "#000"
  paper: "#fff"
  panel-wash: "#f6f6f6"
  rule-grey: "#d1d1d1"
  ghost-grey: "#b0b0b0"
  shadow-grey: "#888"
  label-grey: "#6d6d6d"
  quiet-ink: "#4f4f4f"
  pressed-ink: "#3d3d3d"
  headline-blue: "#2a44af"
  sticker-blue: "#7699fb"
  selection-blue: "#d4e0fe"
  error-rust: "#ac3300"
  footer-hover-grey: "#99a1af"
typography:
  display:
    fontFamily: "'Bebas Neue', 'Arial Narrow', sans-serif"
    fontSize: "3.5rem"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.04rem"
  display-phone:
    fontFamily: "'Bebas Neue', 'Arial Narrow', sans-serif"
    fontSize: "2.75rem"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.04rem"
  headline:
    fontFamily: "'Bebas Neue', 'Arial Narrow', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "-0.02rem"
  lead:
    fontFamily: "'DM Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "'DM Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "'DM Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "'DM Mono', ui-monospace, Menlo, Consolas, 'Courier New', monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1
  comic:
    fontFamily: "'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
rounded:
  frame: "0"
  sticker: "0.125rem"
  control: "0.5rem"
  dropzone: "1rem"
  pill: "999px"
spacing:
  field-gap: "0.3125rem"
  control-gap: "0.875rem"
  stack: "1.125rem"
  gutter-sm: "1.25rem"
  section: "1.5rem"
  gutter-lg: "2.5rem"
  page-foot: "6.5rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem calc(0.5rem + 1px)"
    height: "2.25rem"
  button-primary-hover:
    backgroundColor: "{colors.pressed-ink}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem calc(0.5rem + 1px)"
    height: "2.25rem"
  button-secondary-hover:
    backgroundColor: "{colors.panel-wash}"
  button-inverse:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0.5rem 0.75rem calc(0.5rem + 1px)"
    height: "2.25rem"
  button-inverse-hover:
    backgroundColor: "{colors.panel-wash}"
  button-small:
    typography: "{typography.small}"
    rounded: "{rounded.control}"
    padding: "0.25rem 0.75rem calc(0.25rem + 1px)"
    height: "2rem"
  input:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 0.75rem"
    height: "2.5rem"
  segmented:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0.25rem"
  segmented-thumb:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    height: "2.25rem"
  sticker:
    backgroundColor: "{colors.sticker-blue}"
    textColor: "{colors.ink}"
    typography: "{typography.comic}"
    rounded: "{rounded.sticker}"
    padding: "0.3125rem 0.5rem"
  dropzone:
    textColor: "{colors.quiet-ink}"
    typography: "{typography.small}"
    rounded: "{rounded.dropzone}"
    padding: "1.5rem 1rem"
  editor-section:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.frame}"
    padding: "1.25rem"
  site-header:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    height: "4rem"
---

# Design System: Capy Ambassador credential

## Overview

**Creative North Star: "The Inked Page"**

This system is capy.ai as built, borrowed for one job: a credential that looks like it came from Capy. Everything is black ink on white paper. Frames are square and 2px thick, controls are 8px-cornered with a hard ink shadow thrown down and to the left, headings are Bebas Neue caps, and everything else is monospace. The page around the credential is a plain two-column editor; the credential itself is a three-panel manga page (photo, name, title band) thrown at a slight tilt onto radial focus lines.

The credential is the product and the editor stays out of its way. The preview is not a mock of the export: one canvas routine draws both, at 2400 x 1350, and nothing is uploaded. Texture comes from print devices, not from colour: halftone dots fading out of page corners, a screentone that turns the photo into dots, Capy's brick tile laid faintly over black surfaces.

The name "The Inked Page" and the colour names below were assigned when this record was written from the build; the owner has not confirmed them and may rename them freely. The values are what shipped.

**Provenance.** The visual world was pinned by the owner to capy.ai. Copied verbatim from Capy: the logo and mark paths (official brand kit), the animated header logo, the favicon, the brick tile, and the icons Check, Close, Reset, Spinner, X, LinkedIn and Burst. Drawn for this project in the same grammar (24 grid, 2px round stroke): Download, Upload, Copy, Share. The GitHub mark is GitHub's. Three departures from capy.ai are declared: input placeholders are darker than Capy's for contrast, the workbench may grow wider than Capy's 70.25rem content width so the preview is large, and Capy's mascot illustrations are not used.

**Key Characteristics:**
- Pure black on pure white, with greys only for quiet text, ghosts and rules.
- 2px square frames for structure; 8px corners and a hard bottom-left ink shadow for anything pressable.
- Bebas Neue caps for headings and the card; DM Mono for everything read or typed.
- Print texture instead of colour: halftone corners, photo screentone, brick tile on black.
- Blue is rationed to three roles and never carries structure.
- One canvas routine draws the preview and the file.

## Colors

A two-value palette, ink and paper, with a short grey ramp and a blue that appears three times.

### Primary
- **Ink** (`ink`): text, every frame and border, the primary button, the segmented thumb, the header and footer grounds, the card's title band, the black backdrop.
- **Paper** (`paper`): the page ground, control fills, the card face, text on ink.

### Secondary
- **Headline Blue** (`headline-blue`): the emphasised word of the h1 ("credential") and inline text links, whose underline rests at 30% and fills in on hover. Nothing else.
- **Sticker Blue** (`sticker-blue`): the fill of the one comic sticker.
- **Selection Blue** (`selection-blue`): the text selection background.

### Tertiary
- **Error Rust** (`error-rust`): the border of an invalid input and error text. It is capy.ai's own `--color-orange-dark`, which Capy uses for invalid input borders; here it also colours the error text because Capy's brighter `#ff4512` is too light for small text on white.

### Neutral
- **Panel Wash** (`panel-wash`): secondary and inverse button hover, the dropzone while a file is over it, the crop frame ground, the empty photo panel on the card, footer link text.
- **Rule Grey** (`rule-grey`): the dashed dropzone border at rest, the resting underline of text buttons, footer body text.
- **Ghost Grey** (`ghost-grey`): placeholder content drawn on the card while a field is empty (name, handle, city box).
- **Shadow Grey** (`shadow-grey`): the ink shadow wherever ink itself would vanish: under the primary button, under the inverse button on the black header, and under the card on the black backdrop.
- **Label Grey** (`label-grey`): field labels, hints, the export note, input placeholders and the `@` prefix. This is the lightest grey allowed for text on paper.
- **Quiet Ink** (`quiet-ink`): text buttons, dropzone copy, hint and info status lines, the header's bottom hairline.
- **Pressed Ink** (`pressed-ink`): the primary button's hover fill.
- **Footer Hover Grey** (`footer-hover-grey`): footer link hover only. It is the one cool grey in the build.

### Named Rules
**The Three Blues Rule.** Blue has three jobs: the emphasised h1 word and links, the sticker fill, the text selection. It never fills a button, draws a border, or marks a state.

**The Ink Needs Paper Rule.** A hard shadow must be visible against its ground. On paper it is ink; on ink, or under an ink-filled control, it is Shadow Grey.

**The Photo Is The Only Colour Rule.** The interface and the card are black and white. The single exception is the person's own photo when they choose the Color treatment.

## Typography

**Display Font:** Bebas Neue 400 (with Arial Narrow, sans-serif)
**Body Font:** DM Mono 400 and 500 (with ui-monospace, Menlo, Consolas, Courier New)
**Comic Font:** Comic Neue 700 (with Comic Sans MS, Chalkboard SE)

**Character:** Tall condensed caps shout, a typewriter answers. Bebas Neue matches capy.ai. DM Mono stands in for Capy's ABC Social Mono and Comic Neue 700 stands in for CC Wild Words; both originals are commercial fonts and were not copied. All three are self-hosted through `@fontsource`.

### Hierarchy
- **Display** (400, 3.5rem from 48rem up and 2.75rem below, line-height 0.9, uppercase): the h1 only, left-aligned, balanced wrap.
- **Headline** (400, 1.5rem, line-height 1, uppercase): editor section titles (Photo, Handle, Details, Backdrop) and the header nav link.
- **Lead** (400, 1.125rem from 48rem up and 1rem below, line-height 1.4): the one sentence under the h1, capped at 36rem.
- **Body** (400, 1rem, line-height 1.5): buttons and input text.
- **Small** (400, 0.875rem): segmented items, small buttons, text buttons, status lines, dropzone copy, footer text.
- **Label** (400, 0.75rem, line-height 1, uppercase on labels only): field labels in Label Grey; hints, errors and the export note share the size at line-height 1.3 to 1.4 in sentence case.
- **Comic** (700, 0.8125rem and 0.9375rem from 64rem up, uppercase, 0.02em tracking): the sticker, and the city box on the card.

On the card, type is fitted, not fixed, in units of the 1600 x 900 sheet: the name in Bebas Neue from 168 down to 70 on one line, or two stacked lines up to 136 when one line would fall under 140, tracking -0.012em, line advance 0.86, ellipsis at the floor; "AMBASSADOR" fitted between 170 and 90; the handle in DM Mono 500 from 38 down to 24; the `capy.ai` tag in DM Mono 500 at 28; the city in Comic Neue 700 from 27 down to 18.

### Named Rules
**The Trimmed Caps Rule.** Headings trim their line box (-0.06em above, -0.17em below) so the caps sit tight against whatever is above and below, as on capy.ai. Space headings from the cap edges, not from a loose line box.

**The Mono Reads, Bebas Shouts Rule.** Anything a person reads as a sentence or types is DM Mono. Bebas Neue is for headings and for the card's name and title. Comic Neue is lettering on the art, never interface text.

## Layout

A single page: a black 4rem header, a left-aligned intro, the workbench, a black footer. The page gutter is 1.25rem, 2.5rem from 48rem up. The intro and workbench sit in a container capped at 82rem; the footer's content is capped at 90rem.

From 64rem up the workbench is two columns with a 2.5rem gap: the editor at up to 25rem on the left, and on the right a stage (preview with the export row beneath it) that sticks 1.5rem under the sticky header. The page's 6.5rem bottom margin is moved inside the grid as a second row so the sticky stage can travel through it and stay whole while the last control is in use.

Below 64rem the order is preview, editor, social buttons, export note, then the export bar. The preview bleeds to the screen edges with 2px rules above and below, is capped at 44vh tall, and sticks to the top while the form scrolls; it releases 7.5rem early so it never meets the export bar, which docks to the bottom edge as a two-column row of 2.75rem buttons with a 2px top rule and safe-area padding. The header is not sticky below 64rem and the nav link hides below 40rem.

Inside the editor, sections are padded 1.25rem (1.5rem from 48rem up) and separated by 2px rules; fields stack at 1.125rem, a label sits 0.3125rem above its control, and paired controls sit 0.875rem apart.

Halftone fields (ink dots on a 7px grid, masked to fade diagonally within 55%) sit behind content in the top-right and bottom-left corners of the main area: 18rem by 12rem, shrinking below 48rem to 9rem wide so the top one clears the headline and the bottom one stays out from under the export copy.

## Elevation & Depth

There is no blur anywhere. Depth is a hard ink shadow thrown 2px left and 2px down, native to capy.ai, where every control carries it. A resting control sits 1px up and right of its slot; on hover it drops into the page as the shadow collapses to zero, and on press it scales to 0.98. Frames and panels are flat.

### Shadow Vocabulary
- **Ink** (`box-shadow: -0.125rem 0.125rem 0 0 #000`): secondary buttons, the segmented track, the sticker, and a focused input.
- **Ink on dark** (`box-shadow: -0.125rem 0.125rem 0 0 #888`): primary and inverse buttons.
- **Thumb ink** (`box-shadow: -0.09375rem 0.09375rem 0 0 #000`): the range thumb.
- **Card ink** (canvas, 16 units left and down on the 1600 x 900 sheet): the credential card; ink on the white backdrop, Shadow Grey on the black one. The `capy.ai` tag and city box carry the same device at 5 units.

### Named Rules
**The Bottom-Left Rule.** Every shadow is hard, unblurred and falls down and to the left. One light, one direction, on the page and on the card.

**The Press Into The Page Rule.** Hover removes the shadow and moves the control into its place (150ms, `cubic-bezier(0, 0, 0.2, 1)`); it never lifts, glows or grows. An invisible pad keeps the hit area still while the control moves.

## Shapes

Two families. Structure is square: the editor, its section rules, the preview frame, the crop frame and the city box are 2px to 3px ink lines with no radius. Things you press are soft: buttons and inputs have 8px corners and a 1px ink border, the dropzone has 16px corners and a 3px dashed border, the segmented control is a full pill, the range thumb is a circle.

The card has its own geometry in sheet units: 1120 x 704 with a 34 radius and a 6 border, tilted -2.5 degrees. A diagonal gutter runs from x 468 at the top edge to x 356 at the bottom, cutting the photo panel from the name panel; the title band starts at y 524. The crop frame in the editor repeats the photo panel's proportion (468 : 704) and veils the corner the gutter cuts away. The sticker tilts -7 degrees and straightens to -3 on hover. Nothing else on the page rotates.

Icons are 1rem, drawn on a 24 grid with a 2px round stroke in the current text colour; brand marks (X, LinkedIn, GitHub) are solid.

## Components

### Buttons
Pressable slabs that sink into the page.
- **Shape:** 8px corners, 1px ink border, 2.25rem tall, padding 0.5rem 0.75rem with one extra pixel below, DM Mono 1rem, optional 1rem leading icon at a 0.5rem gap. A small size is 2rem tall at 0.875rem. In the docked mobile export bar and social row they are 2.75rem tall.
- **Primary:** ink fill, paper text, Shadow Grey ink shadow. One per view: Download PNG.
- **Secondary:** paper fill, ink text, ink shadow. The default.
- **Inverse:** paper fill and border with Shadow Grey shadow, for the black header.
- **Hover / Active / Focus:** hover collapses the shadow and shifts the button into its slot, with the fill going to Pressed Ink (primary) or Panel Wash (secondary, inverse); active scales to 0.98; focus-visible is a 3px ink outline offset 2px, paper on the header.
- **Disabled / Busy:** 45% opacity with a not-allowed cursor; while working, the icon is replaced by Capy's spinner (800ms linear).
- **Burst:** when an export lands, Capy's three-stroke burst flashes over the button's top-right corner for 700ms.
- **Text button:** an underlined 0.875rem Quiet Ink link-style button for minor actions (Remove, card-only download); underline goes from Rule Grey to ink on hover.

### Segmented control
Capy's pill toggle, used for two or three mutually exclusive choices.
- **Style:** a paper pill track with a 1px ink border, the ink shadow and 0.25rem padding; items are 2.25rem tall at 0.875rem; a black pill thumb slides under the checked item, whose text turns paper.
- **Behaviour:** a radio group. The thumb and text colour move over 300ms on `cubic-bezier(0.23, 1, 0.32, 1)`. An item may show a brand mark alone with its label kept for assistive tech (the X segment). Focus-visible is a 2px ink outline offset 3px on the item.

### Inputs / Fields
- **Style:** 2.5rem tall, 1px ink border, 8px corners, paper fill, 1rem DM Mono. An uppercase 0.75rem Label Grey label sits above; optional fields say "(optional)" in the label. A hint or an error sits below at 0.75rem, never both.
- **Prefix:** a Label Grey `@` inside the left edge for handles.
- **Placeholder:** Label Grey, not Capy's `#888`, for contrast.
- **Focus:** the ink shadow appears under the field (150ms). The outline is transparent and only shows in forced-colours modes.
- **Error:** the border turns Error Rust and the message below takes the same colour with `role="alert"`.
- **Range:** a 2px ink track with a 1.125rem paper thumb ringed in 2px ink and carrying the thumb shadow.

### Dropzone and crop
- **Dropzone:** 3px dashed Rule Grey border, 16px corners, centred 0.875rem copy over a secondary button. With a file over it the border turns ink and the ground Panel Wash. The preview accepts drops too, showing a dashed ink frame over a 60% paper veil.
- **Crop:** a 7rem-wide square-cornered miniature of the photo panel with a 2px ink frame, draggable and arrow-key movable, beside a zoom range (1x to 3x), a small Replace button and a Remove text button.

### Cards / Containers
- **Editor:** one 2px ink frame on paper, no radius, no shadow, split into sections by 2px ink rules. Each section opens with a Headline.
- **Preview frame:** a 2px ink frame around the 16:9 canvas; on phones only the top and bottom rules remain and it runs edge to edge.

### Navigation
- **Header:** ink ground, 4rem tall, a 1px Quiet Ink hairline below. Capy's logo at 2rem (2.25rem from 71.25rem up) on the left; on the right a Bebas Neue 1.5rem paper link that dims to 70% on hover, and one inverse button. Sticky from 64rem up. On hover the logo runs through five more faces, a quarter second each, when motion is allowed.
- **Footer:** ink ground with the brick tile over it at 7% (2.4rem wide), Capy's logo at 2.375rem, one line of Rule Grey text, and 0.875rem Panel Wash links that go Footer Hover Grey on hover. Focus rings on ink are 2px paper.

### Sticker
The one comic sticker on the page: an empty-state pointer at the photo panel that opens the file picker and disappears once a photo is in. Sticker Blue fill, 1px ink border, 2px corners, ink shadow, Comic Neue 700 uppercase, tilted -7 degrees. It straightens and presses in on hover.

### Export row
Download PNG (primary) first, then Copy image or Share, Post on X, Post on LinkedIn (secondary). One status line beneath, announced politely: Quiet Ink for hints and the format line, Error Rust for failures, each led by a 1rem icon. A 0.75rem Label Grey note carries the privacy sentence once and the card-only download.

### Credential (signature component)
Drawn on canvas by one routine for both preview and export; never rebuilt in the DOM.
- **Sheet:** 1600 x 900 units, exported at 1.5x as a 2400 x 1350 PNG. White or black backdrop; the black one carries the brick tile at 10%.
- **Focus lines:** wedges running in from beyond the sheet edge toward the centre, in bunches with open paper between them, seeded by the handle so a person's pattern is stable. Ink on white, paper on black. When a photo lands and on export they re-ink: seven random frames 65ms apart, then the seeded pattern. Skipped under reduced motion.
- **Card:** paper, tilted, with the card ink shadow. Panel 1 is the photo, cut by the diagonal gutter (a 6-unit ink line). Panel 2 carries the Capy logo at 58 units, a fixed `capy.ai` tag (paper pill-cornered tag with a 3-unit ink border and 12 radius, the same on every card), the fitted name and the handle with its platform mark. Panel 3 is the ink title band with the brick tile at 12% and "AMBASSADOR" in paper.
- **Keyline:** where the photo meets the title band the gutter turns paper, so dark clothing never dissolves into the band.
- **Photo treatments:** Screentone, Mono, or Color. Screentone prints the photo through a dot screen on a 45 degree lattice, tested pixel by pixel so dots bend to follow features instead of averaging them away. Before screening, tone is stretched between the 1st and 99th percentile, exposed for the middle of the frame and sharpened; the lightest 7% is left as bare paper and the darkest 7% as solid ink. A "Dot size" range (3 to 10 sheet units, 6 by default, Fine to Bold) appears under the treatment control when Screentone is chosen and a photo is loaded.
- **City box:** a square paper narration box with a 3-unit ink border and 5-unit ink shadow in the photo panel's bottom-left, lettered in Comic Neue caps.
- **Ghosts:** until the credential is exportable, empty fields are drawn in Ghost Grey ("YOUR NAME", "@handle", "YOUR CITY") and the empty photo panel shows the Capy mark over a halftone ramp on Panel Wash.
- **Card only:** the same card, upright on a transparent ground at 2x, as a secondary download.

### Known limits
Recorded by the finish review, not rules: there is no mascot or manga panel illustration; Comic Neue lacks the brush irregularity of Capy's comic lettering; the focus-line re-ink was implemented but never judged in motion.

## Do's and Don'ts

### Do:
- **Do** keep the interface to ink (`#000`) on paper (`#fff`) with the grey ramp for quiet text, ghosts and rules.
- **Do** give every pressable control 8px corners, a 1px ink border and the hard bottom-left shadow (`-0.125rem 0.125rem 0 0`), and make hover press it into the page.
- **Do** build structure from square 2px ink frames and rules.
- **Do** use Shadow Grey (`#888`) for the shadow wherever an ink shadow would disappear.
- **Do** set headings in Bebas Neue caps with trimmed line boxes, and everything read or typed in DM Mono.
- **Do** use Label Grey (`#6d6d6d`) as the lightest text on paper, placeholders included.
- **Do** draw the preview and the exported file with the same canvas routine, at export resolution.
- **Do** take the Capy logo, mark and brick tile from the brand kit paths as they are, and draw any new icon on the 24 grid with a 2px round stroke.
- **Do** honour reduced motion: the re-ink and the logo faces are skipped, transitions collapse to 1ms.

### Don't:
- **Don't** use blue outside its three roles: the emphasised h1 word and links (`#2a44af`), the sticker fill (`#7699fb`), the text selection (`#d4e0fe`).
- **Don't** blur a shadow or throw one in any direction but down and to the left.
- **Don't** set small text in Capy's `#ff4512`; errors use `#ac3300`.
- **Don't** set placeholders in Capy's `#888`.
- **Don't** add a second comic sticker; the page has one, and it leaves once a photo is in.
- **Don't** rebuild the credential in HTML and CSS for the preview; what is on screen must be what is downloaded.
- **Don't** ship ABC Social Mono or CC Wild Words; they are commercial and were not licensed for this project.
- **Don't** redraw or restyle the Capy logo, and don't imitate Capy's mascot illustrations.
- **Don't** upload the photo or send it anywhere; it is processed in the browser.
