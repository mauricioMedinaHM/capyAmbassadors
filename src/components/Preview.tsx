import { useEffect, useRef, useState } from 'react'
import { ensureFonts, exportSize, renderCredential, type RenderOptions } from '../lib/credential'

interface PreviewProps {
  options: RenderOptions
  label: string
  /** Bump to make the focus lines re-ink. */
  reink: number
}

/**
 * The live credential. It draws the same canvas routine the export uses, at
 * export resolution, and lets CSS scale it down.
 */
export function Preview({ options, label, reink }: PreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const seed = useRef<number | undefined>(undefined)
  const [fontsReady, setFontsReady] = useState(false)
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    let live = true
    ensureFonts().then(() => live && setFontsReady(true))
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    if (reink === 0) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let n = 0
    const id = window.setInterval(() => {
      n += 1
      if (n > 7) {
        seed.current = undefined
        window.clearInterval(id)
      } else {
        seed.current = (Math.random() * 0xffffffff) >>> 0
      }
      setFrame((f) => f + 1)
    }, 65)
    return () => {
      window.clearInterval(id)
      seed.current = undefined
    }
  }, [reink])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !fontsReady) return
    const raf = requestAnimationFrame(() => renderCredential(canvas, { ...options, seed: seed.current }))
    return () => cancelAnimationFrame(raf)
  }, [options, fontsReady, frame])

  const size = exportSize(options.data.format)
  return (
    <canvas
      ref={canvasRef}
      width={size.width}
      height={size.height}
      style={{ aspectRatio: `${size.width} / ${size.height}` }}
      role="img"
      aria-label={label}
    />
  )
}
