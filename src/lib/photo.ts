/** Photo loading and tone processing. All local: files never leave the browser. */

export interface Photo {
  width: number
  height: number
  /** Downscaled original. */
  color: HTMLCanvasElement
  /** Luminance version, slightly lifted in contrast so it holds on a white card. */
  mono: HTMLCanvasElement
}

const MAX_EDGE = 1400

export function loadImage(src: string, crossOrigin = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    if (crossOrigin) img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not decode image'))
    img.src = src
  })
}

function canvasOf(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c
}

export function rasterize(img: HTMLImageElement): Photo {
  const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight))
  const w = Math.max(1, Math.round(img.naturalWidth * scale))
  const h = Math.max(1, Math.round(img.naturalHeight * scale))

  const color = canvasOf(w, h)
  const cctx = color.getContext('2d', { willReadFrequently: true })!
  cctx.imageSmoothingQuality = 'high'
  cctx.drawImage(img, 0, 0, w, h)

  const mono = canvasOf(w, h)
  const data = cctx.getImageData(0, 0, w, h)
  const d = data.data
  for (let i = 0; i < d.length; i += 4) {
    const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]
    const v = Math.max(0, Math.min(255, (y - 128) * 1.12 + 130))
    d[i] = d[i + 1] = d[i + 2] = v
  }
  mono.getContext('2d')!.putImageData(data, 0, 0)

  return { width: w, height: h, color, mono }
}

export async function photoFromBlob(blob: Blob): Promise<Photo> {
  const url = URL.createObjectURL(blob)
  try {
    return rasterize(await loadImage(url))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function photoFromUrl(url: string): Promise<Photo> {
  return rasterize(await loadImage(url, true))
}
