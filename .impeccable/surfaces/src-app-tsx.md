---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Credential generator (single page)

Scope: the whole app, one route. Visitor mode: Operate.

Audience and job: a Capy ambassador, once, on laptop or phone, making a credential image to post. Task: add photo, pick X or GitHub handle, fill name, city or country, export. Constraints: English only; faithful to capy.ai; nothing uploaded; the preview is the export.

Memorable moment: the card is already a finished manga page with Capy's face in the photo panel; the person replaces the face with their own.

Unresolved: deploy target; whether the page should state it is official or community-run; whether program levels (Ambassador, Lead, Fellow) belong on the card.

## Direction contract

THESIS: The credential is a three-panel manga page (photo, name, title band) thrown onto Capy's focus lines. The page around it is a plain two-column editor. It refuses the centered hero followed by a form below the fold.

OWN-WORLD: capy.ai as built. White ground, pure black ink, 2px square frames, 8px-radius controls with a hard bottom-left ink shadow, Bebas Neue caps, DM Mono body, blue #2a44af only on the headline's second word and links, 7px halftone corners, black header and footer.

STORY: The visitor sees a complete credential at once, swaps in their photo and handle, and leaves with a PNG or an open X composer.

FIRST VIEWPORT: Black 4rem header with the logo. Left-aligned h1 and one sentence. Below, a 25rem form card at left; at right a sticky 16:9 preview panel filling the remaining width with the export buttons directly beneath it, Download first. Signature interaction: the focus lines re-ink (a half-second flicker, then settle on a pattern seeded by the handle) when a photo lands and on export. Motion grammar: Capy's 150ms press and 300ms segmented thumb.

FORM: Split editor with sticky live preview, position 1 of 7. seed: none (pinned) "tomes la estetica que tiene capy.ai", "credenciales ... horizontales con el logo de capy", "que las personas pongan su foto y su nickname de x github".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
