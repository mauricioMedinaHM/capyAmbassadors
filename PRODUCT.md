# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React (chosen by the owner). TypeScript and a client-only build with no backend are implementation choices made on their behalf, not confirmed requirements.

## Users

People who are Capy ambassadors and want to announce it publicly. They arrive once, on desktop or phone, with a profile photo at hand and a social account they post from (X or GitHub). Their job: make a credential that looks official enough to post, in a couple of minutes, without design tools.

## Product Purpose

A credential generator for Capy ambassadors. A person adds their photo, picks which handle to show (X or GitHub, their choice), fills in a few fields, and gets a horizontal ambassador credential they can download or share on social networks. Success is the credential actually being posted: it has to look like it came from Capy.

## Operating Context

- One-visit tool: fill in, preview live, export.
- Output is an image posted to X, LinkedIn, GitHub profiles, and chats, so it must read well at timeline size.
- All UI and credential copy is in English.

## Capabilities and Constraints

- Credential is horizontal and carries: the Capy logo, the person's photo, a display name, one handle (X or GitHub, chosen by the person), and city / country. A fixed `capy.ai` tag sits in the top-right corner.
- There is no ambassador number on the card: the owner removed it (2026-12-08) in favour of the fixed Capy tag.
- Export paths: download as an image, and share to social networks.
- Undecided: deploy target; whether credentials get shareable URLs later (would need a server or OG image route).

## Brand Commitments

- Visual language must be faithful to https://capy.ai/: black and white, using the components and icons that site uses. This is binding, set by the owner.
- The credential presents the person as a "Capy Ambassador" and carries the Capy logo.

## Evidence on Hand

- Capy's public site (capy.ai) as the visual source of truth; assets extracted from it are recorded in DESIGN.md once the build lands.
- No testimonials, ambassador counts, program rules, or perks have been provided. Do not invent them.

## Product Principles

1. The credential is the product. The editor exists to get out of its way.
2. It must pass as Capy's own. If a detail would not appear on capy.ai, it does not appear here.
3. What you see is what you export. The preview and the downloaded file are the same render.
4. Nothing leaves the browser. The photo is processed locally.
5. Finish in under two minutes, on a phone as easily as on a laptop.
