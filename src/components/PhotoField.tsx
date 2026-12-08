import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent, type PointerEvent } from 'react'
import { DOTS, PHOTO_BOX, clampCrop, cropRect, type Crop, type Tone } from '../lib/credential'
import type { Photo } from '../lib/photo'
import { Button, Segmented } from './ui'
import { UploadIcon } from './icons'

interface PhotoFieldProps {
  photo: Photo | null
  crop: Crop
  tone: Tone
  dots: number
  error: string | null
  onPick: () => void
  onFile: (file: File) => void
  onRemove: () => void
  onCrop: (crop: Crop) => void
  onTone: (tone: Tone) => void
  onDots: (dots: number) => void
}

const TONES: { value: Tone; label: string }[] = [
  { value: 'screentone', label: 'Screentone' },
  { value: 'mono', label: 'Mono' },
  { value: 'color', label: 'Color' },
]

export function PhotoField({
  photo,
  crop,
  tone,
  dots,
  error,
  onPick,
  onFile,
  onRemove,
  onCrop,
  onTone,
  onDots,
}: PhotoFieldProps) {
  const [over, setOver] = useState(false)

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    const file = e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <>
      {photo ? (
        <div className="crop">
          <CropFrame photo={photo} crop={crop} tone={tone} onCrop={onCrop} />
          <div className="crop__controls">
            <div className="field">
              <label className="field__label" htmlFor="photo-zoom">
                Zoom
              </label>
              <input
                id="photo-zoom"
                className="range"
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={crop.zoom}
                onChange={(e) => onCrop(clampCrop(photo, { ...crop, zoom: Number(e.target.value) }))}
              />
              <p className="field__hint">Drag the photo to reposition it.</p>
            </div>
            <div className="crop__actions">
              <Button small onClick={onPick}>
                Replace
              </Button>
              <button type="button" className="text-button" onClick={onRemove}>
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className="dropzone"
          data-over={over}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={onDrop}
        >
          <p>Drop a photo here, or paste one.</p>
          <Button onClick={onPick} icon={<UploadIcon className="btn__icon" />}>
            Choose photo
          </Button>
        </div>
      )}
      {error ? (
        <p className="field__error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="field">
        <span className="field__label">Treatment</span>
        <Segmented legend="Photo treatment" value={tone} options={TONES} onChange={onTone} />
      </div>
      {photo && tone === 'screentone' ? (
        <div className="field">
          <label className="field__label" htmlFor="photo-dots">
            Dot size
          </label>
          <input
            id="photo-dots"
            className="range"
            type="range"
            min={DOTS.min}
            max={DOTS.max}
            step={DOTS.step}
            value={dots}
            onChange={(e) => onDots(Number(e.target.value))}
          />
          <div className="range__ends" aria-hidden="true">
            <span>Fine</span>
            <span>Bold</span>
          </div>
        </div>
      ) : null}
    </>
  )
}

interface CropFrameProps {
  photo: Photo
  crop: Crop
  tone: Tone
  onCrop: (crop: Crop) => void
}

/** A miniature of the card's photo panel. Drag or use the arrow keys to move the photo under it. */
function CropFrame({ photo, crop, tone, onCrop }: CropFrameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = 224
    const h = Math.round((w * PHOTO_BOX.h) / PHOTO_BOX.w)
    if (canvas.width !== w) canvas.width = w
    if (canvas.height !== h) canvas.height = h
    const ctx = canvas.getContext('2d')!
    const r = cropRect(photo, crop, PHOTO_BOX.w, PHOTO_BOX.h)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(tone === 'color' ? photo.color : photo.mono, r.sx, r.sy, r.sw, r.sh, 0, 0, w, h)
    // Veil the corner the diagonal gutter cuts away on the card.
    const cut = (PHOTO_BOX.cutBottom / PHOTO_BOX.w) * w
    ctx.beginPath()
    ctx.moveTo(w, 0)
    ctx.lineTo(w, h)
    ctx.lineTo(cut, h)
    ctx.closePath()
    ctx.fillStyle = 'rgb(255 255 255 / 0.78)'
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(w, 0)
    ctx.lineTo(cut, h)
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 3
    ctx.stroke()
  }, [photo, crop, tone])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, crop }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start) return
    const rect = e.currentTarget.getBoundingClientRect()
    const r = cropRect(photo, start.crop, PHOTO_BOX.w, PHOTO_BOX.h)
    const dx = ((e.clientX - start.x) / rect.width) * (r.sw / photo.width)
    const dy = ((e.clientY - start.y) / rect.height) * (r.sh / photo.height)
    onCrop(clampCrop(photo, { ...start.crop, cx: start.crop.cx - dx, cy: start.crop.cy - dy }))
  }
  const endDrag = () => {
    drag.current = null
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.06 : 0.02
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }
    const move = moves[e.key]
    if (!move) return
    e.preventDefault()
    onCrop(clampCrop(photo, { ...crop, cx: crop.cx + move[0], cy: crop.cy + move[1] }))
  }

  return (
    <div
      className="crop__frame"
      role="group"
      tabIndex={0}
      aria-label="Photo position. Drag, or use the arrow keys, to move the photo."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <canvas ref={canvasRef} />
    </div>
  )
}
