/**
 * The credential renderer. One canvas routine draws both the live preview and
 * the exported file, so what is on screen is exactly what gets downloaded.
 *
 * All geometry is in logical units on a 1600x900 sheet; `scale` maps it to pixels.
 */
import { LOGO_LIGHT, MARK_LIGHT, TILE_GLYPH, type BrandShape } from './brand'
import type { Photo } from './photo'

export type Platform = 'x' | 'github'
export type Format = 'post' | 'story'

/**
 * The two export shapes. Geometry is in sheet units and `scale` turns units
 * into pixels; `card` places the credential on the sheet.
 */
export const SHEETS = {
  /** 2400 x 1350: the wide image X and LinkedIn show uncropped. */
  post: { w: 1600, h: 900, scale: 1.5, card: { x: 800, y: 450, scale: 1, tilt: -2.5 } },
  /** 1080 x 1920: an Instagram story. */
  story: { w: 1080, h: 1920, scale: 1, card: { x: 540, y: 992, scale: 0.84, tilt: -4 } },
} as const

/** Pixel size of the exported file. */
export function exportSize(format: Format): { width: number; height: number } {
  const sheet = SHEETS[format]
  return { width: Math.round(sheet.w * sheet.scale), height: Math.round(sheet.h * sheet.scale) }
}
export type Tone = 'screentone' | 'mono' | 'color'
export type Backdrop = 'white' | 'black'

/** Screentone dot spacing in sheet units: finer keeps more of the face, coarser reads as print. */
export const DOTS = { min: 3, max: 10, step: 0.5, initial: 6 }

export interface CredentialData {
  name: string
  /** One handle per network. An empty one is left off the card. */
  x: string
  github: string
  city: string
  tone: Tone
  /** Screentone dot spacing, within DOTS. */
  dots: number
  backdrop: Backdrop
  format: Format
}

/** The handles the card shows, in the order it shows them. */
export function handlesOf(data: CredentialData): { platform: Platform; handle: string }[] {
  const all: { platform: Platform; handle: string }[] = [
    { platform: 'x', handle: data.x },
    { platform: 'github', handle: data.github },
  ]
  return all.filter((h) => h.handle.length > 0)
}

/** Focal point (0..1 in image space) and zoom over the cover fit. */
export interface Crop {
  zoom: number
  cx: number
  cy: number
}

export interface RenderOptions {
  data: CredentialData
  photo: Photo | null
  crop: Crop
  /** Draw grey stand-ins for empty fields. Off once the credential is exportable. */
  placeholders: boolean
  /** Focus-line seed override, used while the lines re-ink. */
  seed?: number
}

const DISPLAY = '"Bebas Neue", "Arial Narrow", sans-serif'
const MONO = '"DM Mono", ui-monospace, Menlo, monospace'
const COMIC = '"Comic Neue", "Comic Sans MS", sans-serif'

/** The tag in the card's top-right corner. */
const CARD_TAG = 'capy.ai'

const INK = '#000'
const PAPER = '#fff'
const GHOST = '#b0b0b0'
const TAU = Math.PI * 2

const CARD = { w: 1120, h: 704, r: 34, border: 6, shadow: 16 }
/** x of the diagonal gutter at the top and bottom edge of the card. */
const GUTTER = { top: 468, bottom: 356 }
const BAND_Y = 524
const PAD = 46
const RIGHT = CARD.w - 50

/** Bounding box of the photo panel, which the crop UI mirrors. */
export const PHOTO_BOX = { w: GUTTER.top, h: CARD.h, cutBottom: GUTTER.bottom }

const gutterX = (y: number) => GUTTER.top + (GUTTER.bottom - GUTTER.top) * (y / CARD.h)

const X_ICON =
  'M13.2 10.4 20.4 2h-1.7l-6.3 7.3L7.4 2H1.6l7.6 11-7.6 8.8h1.7l6.6-7.7 5.3 7.7h5.8l-7.8-11.4Zm-2.4 2.7-.8-1.1L4 3.3h2.6l4.9 7 .8 1.1 6.4 9.1h-2.6l-5.3-7.4Z'
const GITHUB_ICON =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z'

/* ---------- small utilities ---------- */

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const pathCache = new Map<string, Path2D>()
function path(d: string): Path2D {
  let p = pathCache.get(d)
  if (!p) {
    p = new Path2D(d)
    pathCache.set(d, p)
  }
  return p
}

function drawShape(ctx: CanvasRenderingContext2D, shape: BrandShape, x: number, y: number, height: number) {
  const s = height / shape.height
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  for (const p of shape.paths) {
    ctx.fillStyle = p.fill
    ctx.fill(path(p.d))
  }
  ctx.restore()
}

function drawIcon(ctx: CanvasRenderingContext2D, d: string, box: number, x: number, y: number, size: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / box, size / box)
  ctx.fillStyle = color
  ctx.fill(path(d), 'evenodd')
  ctx.restore()
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function polygon(ctx: CanvasRenderingContext2D, pts: [number, number][]) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
}

function setFont(ctx: CanvasRenderingContext2D, family: string, size: number, weight = 400, trackingEm = 0) {
  ctx.font = `${weight} ${size}px ${family}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${(trackingEm * size).toFixed(2)}px`
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + '…').width > maxWidth) t = t.slice(0, -1)
  return t.trimEnd() + '…'
}

/** Largest size in [min, max] at which every line fits, or null. */
function fitSize(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  family: string,
  weight: number,
  tracking: number,
  max: number,
  min: number,
  maxWidth: number,
): number | null {
  for (let size = max; size >= min; size -= 2) {
    setFont(ctx, family, size, weight, tracking)
    if (lines.every((l) => ctx.measureText(l).width <= maxWidth)) return size
  }
  return null
}

/* ---------- textures ---------- */

const tileCache = new Map<string, HTMLCanvasElement>()

/** Capy's brick tile of the ¯(I) glyph, used at 10% over black surfaces. */
function tilePattern(ctx: CanvasRenderingContext2D, scale: number, color: string): CanvasPattern | null {
  const tw = 44
  const th = 56
  const key = `${scale}:${color}`
  let tile = tileCache.get(key)
  if (!tile) {
    // Whole pixels, so the tile repeats without a seam at any scale.
    tile = makeCanvas(Math.max(1, Math.round(tw * scale)), Math.max(1, Math.round(th * scale)))
    const t = tile.getContext('2d')!
    t.scale(tile.width / 110, tile.height / 140)
    t.fillStyle = color
    for (const [dx, dy] of [
      [0, 0],
      [55, 70],
      [-55, 70],
    ]) {
      t.save()
      t.translate(dx, dy)
      for (const d of TILE_GLYPH) t.fill(path(d))
      t.restore()
    }
    tileCache.set(key, tile)
  }
  const pattern = ctx.createPattern(tile, 'repeat')
  pattern?.setTransform(new DOMMatrix().scale(tw / tile.width, th / tile.height))
  return pattern
}

/** Manga focus lines: wedges running in from past the sheet edge toward the centre. */
function drawFocusLines(ctx: CanvasRenderingContext2D, seed: number, color: string, w: number, h: number) {
  const rnd = mulberry32(seed)
  const cx = w / 2
  const cy = h / 2
  const R = Math.hypot(cx, cy) + 60
  const edge = (a: number) => Math.min(Math.abs(cx / Math.cos(a)), Math.abs(cy / Math.sin(a)))

  ctx.fillStyle = color
  ctx.beginPath()
  let a = rnd() * 0.2
  const end = a + TAU
  while (a < end) {
    // Lines come in bunches with open paper between them, as in Capy's own key art.
    const count = 1 + Math.floor(rnd() * rnd() * 9)
    const reach = 0.5 + rnd() * 0.36
    for (let i = 0; i < count && a < end; i++) {
      const half = 0.0016 + rnd() * rnd() * 0.016
      const tip = edge(a) * clamp(reach + (rnd() - 0.5) * 0.34, 0.4, 0.95)
      ctx.moveTo(cx + R * Math.cos(a - half), cy + R * Math.sin(a - half))
      ctx.lineTo(cx + R * Math.cos(a + half), cy + R * Math.sin(a + half))
      ctx.lineTo(cx + tip * Math.cos(a), cy + tip * Math.sin(a))
      ctx.closePath()
      a += half * 2 + 0.004 + rnd() * 0.02
    }
    a += 0.05 + rnd() * rnd() * 0.3
  }
  ctx.fill()
}

/* ---------- photo panel ---------- */

export function cropRect(photo: Photo, crop: Crop, boxW: number, boxH: number) {
  const cover = Math.max(boxW / photo.width, boxH / photo.height)
  const s = cover * crop.zoom
  const sw = boxW / s
  const sh = boxH / s
  const sx = clamp(crop.cx * photo.width - sw / 2, 0, photo.width - sw)
  const sy = clamp(crop.cy * photo.height - sh / 2, 0, photo.height - sh)
  return { sx, sy, sw, sh }
}

/** Clamps zoom and pulls the focal point back inside the photo. */
export function clampCrop(photo: Photo, crop: Crop): Crop {
  const zoom = clamp(crop.zoom, 1, 3)
  const r = cropRect(photo, { ...crop, zoom }, PHOTO_BOX.w, PHOTO_BOX.h)
  return { zoom, cx: (r.sx + r.sw / 2) / photo.width, cy: (r.sy + r.sh / 2) / photo.height }
}

/**
 * Share of a screen cell lying under each screen level: SCREEN_LEVEL[c] is the
 * level below which c/255 of the cell sits, so a tone prints at its true weight.
 */
const SCREEN_LEVEL = (() => {
  const n = 96
  const values = new Float32Array(n * n)
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      values[j * n + i] = 0.5 - 0.5 * Math.cos((Math.PI * (i + 0.5)) / n) * Math.cos((Math.PI * (j + 0.5)) / n)
    }
  }
  values.sort()
  const level = new Float32Array(256)
  for (let c = 0; c < 256; c++) level[c] = values[Math.round((c / 255) * (values.length - 1))]
  return level
})()

/** Reads a canvas back as lightness, 0..255 per pixel. */
function lightnessOf(canvas: HTMLCanvasElement): Float32Array {
  const px = canvas.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, canvas.width, canvas.height).data
  const out = new Float32Array(canvas.width * canvas.height)
  for (let i = 0, p = 0; p < out.length; i += 4, p++) {
    out[p] = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]
  }
  return out
}

/** A soft copy of `base`, made by shrinking it and drawing it back up. */
function softened(base: HTMLCanvasElement, factor: number): Float32Array {
  const sw = Math.max(2, Math.round(base.width / factor))
  const sh = Math.max(2, Math.round(base.height / factor))
  const small = makeCanvas(sw, sh)
  const sctx = small.getContext('2d')!
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(base, 0, 0, sw, sh)
  const back = makeCanvas(base.width, base.height)
  const bctx = back.getContext('2d', { willReadFrequently: true })!
  bctx.imageSmoothingQuality = 'high'
  bctx.drawImage(small, 0, 0, base.width, base.height)
  return lightnessOf(back)
}

/**
 * Screentone: the photo is printed through a dot screen on a 45 degree lattice.
 * Every pixel is tested against the screen, so a dot bends to follow an eyelid
 * or a jawline instead of averaging it away, and the face stays readable at
 * any dot size. Before screening, the tone is levelled, exposed for the middle
 * of the frame and sharpened, and the extremes are pushed to bare paper and
 * solid ink so they carry no stray specks.
 */
function screentone(
  src: HTMLCanvasElement,
  r: { sx: number; sy: number; sw: number; sh: number },
  outW: number,
  outH: number,
  pitch: number,
): HTMLCanvasElement {
  const base = makeCanvas(outW, outH)
  const bctx = base.getContext('2d', { willReadFrequently: true })!
  bctx.imageSmoothingQuality = 'high'
  bctx.drawImage(src, r.sx, r.sy, r.sw, r.sh, 0, 0, outW, outH)
  const lum = lightnessOf(base)
  const n = lum.length

  // Levels: stretch the 1st..99th percentile so flat or dim photos carry tone.
  const hist = new Uint32Array(256)
  for (let p = 0; p < n; p++) hist[Math.round(lum[p])]++
  let lo = 0
  let hi = 255
  for (let acc = 0; lo < 255; lo++) {
    acc += hist[lo]
    if (acc > n * 0.01) break
  }
  for (let acc = 0; hi > 0; hi--) {
    acc += hist[hi]
    if (acc > n * 0.01) break
  }
  const span = Math.max(48, hi - lo)

  // Exposure: read the middle of the frame, where the person is, and lift or
  // settle the midtones so a face lands in the light half of the scale.
  const x0 = Math.floor(outW * 0.14)
  const x1 = Math.floor(outW * 0.78)
  const y0 = Math.floor(outH * 0.1)
  const y1 = Math.floor(outH * 0.8)
  const mid = new Uint32Array(256)
  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) mid[Math.round(lum[y * outW + x])]++
  }
  let count = 0
  for (let v = 0; v < 256; v++) count += mid[v]
  let median = 0
  for (let acc = 0; median < 255; median++) {
    acc += mid[median]
    if (acc >= count / 2) break
  }
  const m = clamp((median - lo) / span, 0.06, 0.94)
  const gamma = clamp(Math.log(0.54) / Math.log(m), 0.62, 1.3)
  const curve = new Float32Array(256)
  for (let v = 0; v < 256; v++) curve[v] = Math.pow(clamp((v - lo) / span, 0, 1), gamma)

  // Detail: a tight soft copy sharpens features, a wide one separates the
  // figure from what is behind it.
  const tight = softened(base, Math.max(2, pitch * 0.55))
  const wide = softened(base, Math.max(8, outW / 14))

  // The screen is cos(kx)cos(ky): dot centres where the two agree in sign.
  const k = Math.PI / (Math.SQRT1_2 * pitch)
  const cx = new Float32Array(outW)
  const cy = new Float32Array(outH)
  for (let x = 0; x < outW; x++) cx[x] = Math.cos(k * x)
  for (let y = 0; y < outH; y++) cy[y] = Math.cos(k * y)
  const edge = pitch / 1.5

  const out = makeCanvas(outW, outH)
  const ctx = out.getContext('2d')!
  const image = ctx.createImageData(outW, outH)
  const data = image.data
  for (let y = 0, p = 0; y < outH; y++) {
    const rowCos = cy[y]
    for (let x = 0; x < outW; x++, p++) {
      const v = lum[p]
      const light = curve[Math.round(v)] + (0.75 * (v - tight[p]) + 0.28 * (v - wide[p])) / span
      // Darkness, with the contrast opened up around the middle.
      let d = 0.5 + (0.5 - light) * 1.22
      let ink: number
      if (d <= 0.07) ink = 0
      else if (d >= 0.93) ink = 1
      else {
        d = (d - 0.07) / 0.86
        const screen = 0.5 - 0.5 * cx[x] * rowCos
        ink = clamp(0.5 + (SCREEN_LEVEL[Math.round(d * 255)] - screen) * edge, 0, 1)
      }
      const c = 255 - Math.round(ink * 255)
      const i = p * 4
      data[i] = c
      data[i + 1] = c
      data[i + 2] = c
      data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return out
}

function placeholderPanel(outW: number, outH: number, scale: number): HTMLCanvasElement {
  const out = makeCanvas(outW, outH)
  const ctx = out.getContext('2d')!
  ctx.scale(scale, scale)
  const w = outW / scale
  const h = outH / scale
  ctx.fillStyle = '#f6f6f6'
  ctx.fillRect(0, 0, w, h)
  // Halftone ramp out of the bottom-left corner, as in Capy's section corners.
  ctx.fillStyle = INK
  ctx.beginPath()
  const pitch = 11
  const a = pitch * Math.SQRT2
  for (let j = 0; j * (a / 2) <= h + a; j++) {
    const y = j * (a / 2)
    const off = j % 2 ? a / 2 : 0
    for (let i = 0; i * a <= w + a; i++) {
      const x = i * a + off
      const t = clamp(1 - (x / w) * 0.95 - ((h - y) / h) * 1.15, 0, 1)
      if (t <= 0.02) continue
      const radius = pitch * 0.5 * Math.sqrt(t)
      ctx.moveTo(x + radius, y)
      ctx.arc(x, y, radius, 0, TAU)
    }
  }
  ctx.fill()
  const size = 250
  const midX = (gutterX(CARD.h * 0.42) - size) / 2
  drawShape(ctx, MARK_LIGHT, midX, CARD.h * 0.42 - size / 2, size)
  return out
}

let panelCache: { key: string; photo: Photo | null; canvas: HTMLCanvasElement } | null = null

function photoPanel(photo: Photo | null, crop: Crop, tone: Tone, dots: number, scale: number): HTMLCanvasElement {
  const outW = Math.round(PHOTO_BOX.w * scale)
  const outH = Math.round(PHOTO_BOX.h * scale)
  const pitch = clamp(dots, DOTS.min, DOTS.max)
  const key = photo
    ? `${tone}:${tone === 'screentone' ? pitch : 0}:${scale}:${crop.zoom.toFixed(4)}:${crop.cx.toFixed(4)}:${crop.cy.toFixed(4)}`
    : `empty:${scale}`
  if (panelCache && panelCache.key === key && panelCache.photo === photo) return panelCache.canvas

  let canvas: HTMLCanvasElement
  if (!photo) {
    canvas = placeholderPanel(outW, outH, scale)
  } else {
    const r = cropRect(photo, crop, PHOTO_BOX.w, PHOTO_BOX.h)
    if (tone === 'screentone') {
      canvas = screentone(photo.mono, r, outW, outH, pitch * scale)
    } else {
      canvas = makeCanvas(outW, outH)
      const ctx = canvas.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(tone === 'mono' ? photo.mono : photo.color, r.sx, r.sy, r.sw, r.sh, 0, 0, outW, outH)
    }
  }
  panelCache = { key, photo, canvas }
  return canvas
}

/* ---------- card ---------- */

interface NameLayout {
  lines: string[]
  size: number
}

function layoutName(ctx: CanvasRenderingContext2D, raw: string, maxWidth: number): NameLayout {
  const text = raw.trim().replace(/\s+/g, ' ').toUpperCase()
  const tracking = -0.012
  const one = fitSize(ctx, [text], DISPLAY, 400, tracking, 168, 70, maxWidth)
  // A single line that is already big wins; otherwise two stacked lines set larger read better.
  if (one && one >= 140) return { lines: [text], size: one }

  const words = text.split(' ')
  if (words.length > 1) {
    setFont(ctx, DISPLAY, 100, 400, tracking)
    let best: [string, string] = [words[0], words.slice(1).join(' ')]
    let bestWidth = Infinity
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' ')
      const b = words.slice(i).join(' ')
      const wMax = Math.max(ctx.measureText(a).width, ctx.measureText(b).width)
      if (wMax < bestWidth) {
        bestWidth = wMax
        best = [a, b]
      }
    }
    const two = fitSize(ctx, best, DISPLAY, 400, tracking, 136, 70, maxWidth)
    if (two && (!one || two > one)) return { lines: best, size: two }
    if (one) return { lines: [text], size: one }
    setFont(ctx, DISPLAY, 70, 400, tracking)
    return { lines: best.map((l) => ellipsize(ctx, l, maxWidth)), size: 70 }
  }

  if (one) return { lines: [text], size: one }
  setFont(ctx, DISPLAY, 70, 400, tracking)
  return { lines: [ellipsize(ctx, text, maxWidth)], size: 70 }
}

function drawCard(ctx: CanvasRenderingContext2D, opts: RenderOptions, scale: number, shadowColor: string) {
  const { data, photo, crop, placeholders } = opts
  const { w, h, r, border } = CARD

  // Ink shadow, bottom-left, as on every Capy control.
  roundRect(ctx, -CARD.shadow, CARD.shadow, w, h, r)
  ctx.fillStyle = shadowColor
  ctx.fill()

  ctx.save()
  roundRect(ctx, 0, 0, w, h, r)
  ctx.clip()
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w, h)

  // Panel 1: the photo, cut by the diagonal gutter.
  ctx.save()
  polygon(ctx, [
    [0, 0],
    [GUTTER.top, 0],
    [GUTTER.bottom, h],
    [0, h],
  ])
  ctx.clip()
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(photoPanel(photo, crop, data.tone, data.dots, scale), 0, 0, PHOTO_BOX.w, PHOTO_BOX.h)
  ctx.restore()

  // Panel 3: the title band.
  polygon(ctx, [
    [gutterX(BAND_Y), BAND_Y],
    [w, BAND_Y],
    [w, h],
    [gutterX(h), h],
  ])
  ctx.fillStyle = INK
  ctx.fill()
  const tile = tilePattern(ctx, scale, PAPER)
  if (tile) {
    ctx.save()
    ctx.globalAlpha = 0.12
    ctx.fillStyle = tile
    ctx.fill()
    ctx.restore()
  }
  const bandH = h - BAND_Y
  const bandX = gutterX(BAND_Y + bandH / 2) + PAD
  const titleSize = fitSize(ctx, ['AMBASSADOR'], DISPLAY, 400, 0, 170, 90, RIGHT - bandX) ?? 90
  setFont(ctx, DISPLAY, titleSize, 400, 0)
  ctx.fillStyle = PAPER
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillText('AMBASSADOR', bandX, BAND_Y + (bandH + titleSize * 0.7) / 2)

  // The gutter itself.
  ctx.beginPath()
  ctx.moveTo(GUTTER.top, 0)
  ctx.lineTo(GUTTER.bottom, h)
  ctx.strokeStyle = INK
  ctx.lineWidth = border
  ctx.stroke()

  // Where the photo meets the title band the gutter turns white, so dark
  // clothing in the photo never dissolves into the black band.
  ctx.beginPath()
  ctx.moveTo(gutterX(BAND_Y - 8) + border, BAND_Y - 8)
  ctx.lineTo(gutterX(h) + border, h)
  ctx.strokeStyle = PAPER
  ctx.stroke()

  // Panel 2: who this is.
  const logoH = 58
  const logoY = 44
  drawShape(ctx, LOGO_LIGHT, gutterX(logoY + logoH / 2) + PAD, logoY, logoH)

  // Capy's address, printed on every card: whoever sees the post knows where to go.
  {
    setFont(ctx, MONO, 28, 500)
    const tw = ctx.measureText(CARD_TAG).width
    const tagW = tw + 36
    const tagH = 54
    const tx = RIGHT - tagW
    const ty = 46
    roundRect(ctx, tx - 5, ty + 5, tagW, tagH, 12)
    ctx.fillStyle = INK
    ctx.fill()
    roundRect(ctx, tx, ty, tagW, tagH, 12)
    ctx.fillStyle = PAPER
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = INK
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.textBaseline = 'middle'
    ctx.fillText(CARD_TAG, tx + 18, ty + tagH / 2 + 1)
    ctx.textBaseline = 'alphabetic'
  }

  // One handle sits on a single generous row; two stack, a little smaller.
  const handles = handlesOf(data)
  const rows: { platform: Platform; label: string; ghost: boolean }[] = handles.length
    ? handles.map((h) => ({ platform: h.platform, label: `@${h.handle}`, ghost: false }))
    : placeholders
      ? [{ platform: 'x', label: '@handle', ghost: true }]
      : []
  const two = rows.length > 1
  const rowGap = two ? 52 : 0
  const lastBaseline = BAND_Y - (two ? 40 : 50)
  const firstBaseline = lastBaseline - rowGap * (rows.length - 1)

  const nameTop = logoY + logoH + 34
  const nameBottom = (rows.length ? firstBaseline : BAND_Y) - (two ? 54 : 62)
  const nameMid = (nameTop + nameBottom) / 2
  const nameWidth = RIGHT - (gutterX(nameMid - 60) + PAD)
  const hasName = data.name.trim().length > 0
  if (hasName || placeholders) {
    const layout = layoutName(ctx, hasName ? data.name : 'Your name', nameWidth)
    const cap = layout.size * 0.7
    const advance = layout.size * 0.86
    const block = cap + advance * (layout.lines.length - 1)
    setFont(ctx, DISPLAY, layout.size, 400, -0.012)
    ctx.fillStyle = hasName ? INK : GHOST
    layout.lines.forEach((line, i) => {
      const baseline = nameMid - block / 2 + cap + advance * i
      ctx.fillText(line, gutterX(baseline - cap / 2) + PAD, baseline)
    })
  }

  const icon = two ? 30 : 34
  // Each row starts on the diagonal, so a pair steps along the gutter.
  const placed = rows.map((row, i) => {
    const baseline = firstBaseline + rowGap * i
    const hx = gutterX(baseline - 14) + PAD
    return { ...row, baseline, hx, textX: hx + icon + 14 }
  })
  // A pair is set at one size: the largest that fits the longer handle.
  const handleSize = Math.min(
    ...placed.map((row) => fitSize(ctx, [row.label], MONO, 500, 0, two ? 33 : 38, 22, RIGHT - row.textX) ?? 22),
  )
  for (const row of placed) {
    const color = row.ghost ? GHOST : INK
    if (row.platform === 'x') drawIcon(ctx, X_ICON, 24, row.hx, row.baseline - icon * 0.85, icon, color)
    else drawIcon(ctx, GITHUB_ICON, 16, row.hx, row.baseline - icon * 0.88, icon, color)
    setFont(ctx, MONO, handleSize, 500)
    ctx.fillStyle = color
    ctx.fillText(ellipsize(ctx, row.label, RIGHT - row.textX), row.textX, row.baseline)
  }

  // Narration box on the photo panel: where this ambassador is based.
  const city = data.city.trim().replace(/\s+/g, ' ')
  if (city || placeholders) {
    const ghost = !city
    const text = (city || 'Your city').toUpperCase()
    const maxText = GUTTER.bottom - 30 * 2 - 18 * 2 - 22
    const size = fitSize(ctx, [text], COMIC, 700, 0.02, 27, 18, maxText) ?? 18
    setFont(ctx, COMIC, size, 700, 0.02)
    const shown = ellipsize(ctx, text, maxText)
    const tw = ctx.measureText(shown).width
    const boxW = tw + 36
    const boxH = size + 26
    const bx = 30
    const by = h - 30 - boxH
    ctx.fillStyle = ghost ? GHOST : INK
    ctx.fillRect(bx - 5, by + 5, boxW, boxH)
    ctx.fillStyle = PAPER
    ctx.fillRect(bx, by, boxW, boxH)
    ctx.lineWidth = 3
    ctx.strokeStyle = ghost ? GHOST : INK
    ctx.strokeRect(bx, by, boxW, boxH)
    ctx.fillStyle = ghost ? GHOST : INK
    ctx.textBaseline = 'middle'
    ctx.fillText(shown, bx + 18, by + boxH / 2 + 1)
    ctx.textBaseline = 'alphabetic'
  }
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
  ctx.restore()

  roundRect(ctx, border / 2, border / 2, w - border, h - border, r - border / 2)
  ctx.strokeStyle = INK
  ctx.lineWidth = border
  ctx.stroke()
}

/* ---------- public API ---------- */

export function focusSeed(data: CredentialData): number {
  return hashString(`capy:${(data.x || data.github).toLowerCase() || 'ambassador'}`)
}

function prepare(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  const ctx = canvas.getContext('2d')!
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, w, h)
  return ctx
}

/**
 * The story's lettering, set as on Capy's own program art: a Bebas title over
 * the card and a comic-caps line under it. Each is outlined in the ground
 * colour, the way manga lettering sits on top of speed lines.
 */
function drawStoryLettering(ctx: CanvasRenderingContext2D, ink: string, ground: string) {
  const mid = SHEETS.story.w / 2
  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.lineJoin = 'round'
  const letter = (text: string, y: number, outline: number) => {
    ctx.strokeStyle = ground
    ctx.lineWidth = outline
    ctx.strokeText(text, mid, y)
    ctx.fillStyle = ink
    ctx.fillText(text, mid, y)
  }
  const title = ['CAPY', 'AMBASSADORS']
  const size = fitSize(ctx, title, DISPLAY, 400, 0, 184, 120, 840) ?? 120
  setFont(ctx, DISPLAY, size, 400, 0)
  const top = 286
  letter(title[0], top + size * 0.7, 26)
  letter(title[1], top + size * 0.7 + size * 0.86, 26)
  setFont(ctx, COMIC, 46, 700, 0.04)
  letter('CAPY.AI/AMBASSADORS', 1452, 18)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'
  ctx.restore()
}

/** Draws the whole sheet for the chosen format: backdrop, focus lines, lettering and the tilted card. */
export function renderCredential(canvas: HTMLCanvasElement, opts: RenderOptions) {
  const format = opts.data.format
  const sheet = SHEETS[format]
  const { w, h, scale, card } = sheet
  const ctx = prepare(canvas, Math.round(w * scale), Math.round(h * scale))
  ctx.scale(scale, scale)
  const dark = opts.data.backdrop === 'black'
  const ink = dark ? PAPER : INK
  const ground = dark ? INK : PAPER

  ctx.fillStyle = ground
  ctx.fillRect(0, 0, w, h)
  if (dark) {
    const tile = tilePattern(ctx, scale, PAPER)
    if (tile) {
      ctx.save()
      ctx.globalAlpha = 0.1
      ctx.fillStyle = tile
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    }
  }
  drawFocusLines(ctx, opts.seed ?? focusSeed(opts.data), ink, w, h)
  if (format === 'story') drawStoryLettering(ctx, ink, ground)

  ctx.save()
  ctx.translate(card.x, card.y)
  ctx.rotate((card.tilt * Math.PI) / 180)
  ctx.scale(card.scale, card.scale)
  ctx.translate(-CARD.w / 2, -CARD.h / 2)
  drawCard(ctx, opts, scale * card.scale, dark ? '#888' : INK)
  ctx.restore()
}

/** Draws only the card, upright, on a transparent ground. */
export function renderCardOnly(opts: RenderOptions, scale = 2): HTMLCanvasElement {
  const margin = 8
  const canvas = makeCanvas(
    (CARD.w + CARD.shadow + margin * 2) * scale,
    (CARD.h + CARD.shadow + margin * 2) * scale,
  )
  const ctx = prepare(canvas, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.translate(CARD.shadow + margin, margin)
  drawCard(ctx, opts, scale, INK)
  return canvas
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not encode PNG'))), 'image/png')
  })
}

export async function ensureFonts(): Promise<void> {
  if (!document.fonts?.load) return
  await Promise.all([
    document.fonts.load('400 96px "Bebas Neue"', 'AMBASSADOR'),
    document.fonts.load('500 32px "DM Mono"', '@handle capy.ai 0123456789'),
    document.fonts.load('700 26px "Comic Neue"', 'CITY CAPY.AI/AMBASSADORS'),
  ]).catch(() => undefined)
}
