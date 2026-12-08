# Capy Ambassador credential

A one-page generator for Capy Ambassador credentials. A person adds a photo, picks an X or GitHub handle, fills in a name and a city or country, and downloads or shares a 16:9 PNG.

Everything runs in the browser. The photo is never uploaded.

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

`dist/` is a static site. It deploys as-is to Vercel, Netlify, Cloudflare Pages or GitHub Pages.

## Prefilled links

Fields can be set from the URL, so a program lead can send each ambassador a link that is already filled in:

```
/?name=Jane%20Doe&platform=github&handle=janedoe&city=Lima
```

| Parameter  | Values                             |
| ---------- | ---------------------------------- |
| `name`     | Display name, 40 characters max    |
| `platform` | `x` or `github`                    |
| `handle`   | Handle, `@handle` or a profile URL |
| `city`     | City or country, 32 characters max |
| `tone`     | `screentone`, `mono` or `color`    |
| `dots`     | Screentone dot size, `3` to `10`   |
| `backdrop` | `white` or `black`                 |

The photo cannot be set from a link. Text fields are remembered in `localStorage` between visits.

## How it is built

- `src/lib/credential.ts` draws the credential on a canvas. The live preview and the exported file come from the same routine, at 2400 × 1350.
- `src/lib/photo.ts` loads and tones the photo. `src/lib/github.ts` reads a public GitHub profile when the person asks for it. `src/lib/share.ts` handles download, clipboard and share.
- `src/lib/brand.ts` holds the Capy logo and mark paths, copied verbatim from Capy's official brand kit.
- `src/styles.css` carries the tokens and components, following capy.ai.

## Fonts and brand assets

- Bebas Neue, DM Mono and Comic Neue are open-source and self-hosted through `@fontsource`. capy.ai itself sets body text in ABC Social Mono and comic lettering in CC Wild Words, which are commercial fonts and are not included here.
- The Capy logo, mark and favicon belong to Capy. Use this project only where you have Capy's permission to use them.
