import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from 'react'
import {
  DOTS,
  canvasToPng,
  renderCardOnly,
  renderCredential,
  type Backdrop,
  type CredentialData,
  type Crop,
  type Platform,
  type RenderOptions,
  type Tone,
} from './lib/credential'
import { photoFromBlob, photoFromUrl, type Photo } from './lib/photo'
import { GitHubLookupError, fetchGitHubProfile, isValidGitHubHandle } from './lib/github'
import {
  canCopyImage,
  canShareFile,
  copyImage,
  downloadBlob,
  linkedInIntentUrl,
  shareFile,
  xIntentUrl,
} from './lib/share'
import { Button, Segmented, TextField } from './components/ui'
import { PhotoField } from './components/PhotoField'
import { Preview } from './components/Preview'
import { SiteFooter, SiteHeader } from './components/SiteChrome'
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  GitHubLogo,
  LinkedInLogo,
  ShareIcon,
  SpinnerIcon,
  XLogo,
} from './components/icons'

const STORAGE_KEY = 'capy-ambassador-credential:v1'
const NAME_MAX = 40
const CITY_MAX = 32
const DEFAULT_CROP: Crop = { zoom: 1, cx: 0.5, cy: 0.42 }

const DEFAULTS: CredentialData = {
  name: '',
  platform: 'x',
  handle: '',
  city: '',
  tone: 'screentone',
  dots: DOTS.initial,
  backdrop: 'white',
}

const PLATFORMS: { value: Platform; label: string; icon: ReactNode; iconOnly?: boolean }[] = [
  // The X mark is the name, so the visible label would only repeat it.
  { value: 'x', label: 'X', icon: <XLogo />, iconOnly: true },
  { value: 'github', label: 'GitHub', icon: <GitHubLogo /> },
]
const BACKDROPS: { value: Backdrop; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
]

const HANDLE_MAX: Record<Platform, number> = { x: 15, github: 39 }
/** A slash or a colon marks a profile address; a dot alone is part of a handle. */
const ADDRESS = /[/:]/
const SCHEME = /^[a-z][a-z0-9+.-]*:\/*/i
const DOMAIN = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|ai|dev|co|me|app|social|xyz)$/

/**
 * Accepts "@you", "you", or a profile address, and switches network when the
 * address names one. Dots, hyphens and underscores are all kept: the card
 * shows the nickname as the person writes it.
 */
function parseHandle(raw: string, current: Platform): { handle: string; platform: Platform } {
  let value = raw.trim()
  let platform = current
  if (ADDRESS.test(value)) {
    const hasScheme = SCHEME.test(value)
    const rest = value.replace(SCHEME, '')
    const slash = rest.indexOf('/')
    const head = slash < 0 ? rest : rest.slice(0, slash)
    const host = head.replace(/^(?:www|mobile|m)\./i, '').toLowerCase()
    if (hasScheme || DOMAIN.test(host)) {
      if (host === 'github.com') platform = 'github'
      else if (host === 'x.com' || host === 'twitter.com') platform = 'x'
      // The handle is the first thing after the site; until it is typed there is none.
      value = slash < 0 ? '' : rest.slice(slash + 1)
    } else {
      // "you/anything": a handle with something trailing it.
      value = head
    }
  }
  const handle = value
    .replace(/^@+/, '')
    .split(/[/?#\s]/)[0]
    .replace(/[^A-Za-z0-9._-]/g, '')
    .slice(0, HANDLE_MAX[platform])
  return { handle, platform }
}

/** A saved or linked dot size, snapped to the slider's steps; null when it is not a usable number. */
function dotSize(raw: unknown): number | null {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : NaN
  if (!Number.isFinite(n)) return null
  return Math.min(DOTS.max, Math.max(DOTS.min, Math.round(n / DOTS.step) * DOTS.step))
}

function initialData(): CredentialData {
  const data: CredentialData = { ...DEFAULTS }
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (saved && typeof saved === 'object') {
      const s = saved as Record<string, unknown>
      if (s.platform === 'x' || s.platform === 'github') data.platform = s.platform
      if (s.tone === 'screentone' || s.tone === 'mono' || s.tone === 'color') data.tone = s.tone
      if (s.backdrop === 'white' || s.backdrop === 'black') data.backdrop = s.backdrop
      data.dots = dotSize(s.dots) ?? data.dots
      if (typeof s.name === 'string') data.name = s.name.slice(0, NAME_MAX)
      if (typeof s.city === 'string') data.city = s.city.slice(0, CITY_MAX)
      if (typeof s.handle === 'string') data.handle = parseHandle(s.handle, data.platform).handle
    }
  } catch {
    // Storage is unavailable or corrupt: start clean.
  }
  // A link can carry the fields, so whoever runs the program can send a prefilled one.
  const q = new URLSearchParams(window.location.search)
  const platform = q.get('platform')
  if (platform === 'x' || platform === 'github') data.platform = platform
  const handle = q.get('handle')
  if (handle) {
    const parsed = parseHandle(handle, data.platform)
    data.handle = parsed.handle
    data.platform = parsed.platform
  }
  const name = q.get('name')
  if (name) data.name = name.slice(0, NAME_MAX)
  const city = q.get('city')
  if (city) data.city = city.slice(0, CITY_MAX)
  const tone = q.get('tone')
  if (tone === 'screentone' || tone === 'mono' || tone === 'color') data.tone = tone
  const backdrop = q.get('backdrop')
  if (backdrop === 'white' || backdrop === 'black') data.backdrop = backdrop
  data.dots = dotSize(q.get('dots')) ?? data.dots
  return data
}

type Action = 'download' | 'copy' | 'share' | 'x' | 'linkedin'

interface Status {
  kind: 'ok' | 'error'
  text: string
  link?: { label: string; href: string }
}

const PASTE_KEYS = /Mac|iPhone|iPad/.test(navigator.userAgent) ? '⌘V' : 'Ctrl+V'

export function App() {
  const [data, setData] = useState<CredentialData>(initialData)
  // What the handle input shows. It differs from data.handle only while a profile URL is being typed.
  const [handleDraft, setHandleDraft] = useState(data.handle)
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [crop, setCrop] = useState<Crop>(DEFAULT_CROP)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [handleError, setHandleError] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  const [status, setStatus] = useState<Status | null>(null)
  const [busy, setBusy] = useState<Action | null>(null)
  const [burst, setBurst] = useState<Action | null>(null)
  const [reink, setReink] = useState(0)
  const [dropOver, setDropOver] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  const nativeShare = useMemo(() => canShareFile() && window.matchMedia('(pointer: coarse)').matches, [])
  const ready = data.name.trim().length > 0 && data.handle.length > 0

  const options = useMemo<RenderOptions>(
    () => ({ data, photo, crop, placeholders: !ready }),
    [data, photo, crop, ready],
  )

  const update = useCallback(<K extends keyof CredentialData>(key: K, value: CredentialData[K]) => {
    setData((d) => ({ ...d, [key]: value }))
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Private mode: nothing to persist.
    }
  }, [data])

  /* ----- photo ----- */

  const acceptPhoto = useCallback((next: Photo) => {
    setPhoto(next)
    setCrop(DEFAULT_CROP)
    setPhotoError(null)
    setReink((n) => n + 1)
  }, [])

  const loadFile = useCallback(
    async (file: Blob) => {
      if (file.type && !file.type.startsWith('image/')) {
        setPhotoError('That file is not an image. Use a JPG, PNG or WebP.')
        return
      }
      try {
        acceptPhoto(await photoFromBlob(file))
      } catch {
        setPhotoError('Could not read that file. Use a JPG, PNG or WebP.')
      }
    },
    [acceptPhoto],
  )

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith('image/'))
      if (!file) return
      e.preventDefault()
      void loadFile(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [loadFile])

  // Development only: ?photo=/path loads a local test photo, ?bare shows the sheet alone.
  useEffect(() => {
    if (!import.meta.env.DEV) return
    const q = new URLSearchParams(window.location.search)
    const src = q.get('photo')
    if (src?.startsWith('/')) void photoFromUrl(src).then(acceptPhoto)
    if (q.has('bare')) {
      const style = document.createElement('style')
      style.textContent =
        '.site-header,.intro,.editor,.export,.site-footer,.halftone,.sticker{display:none!important}' +
        '.wide{max-width:none}.container{padding:0}.workbench{display:block}main{padding:0}' +
        '.preview{width:100%!important}.preview-slot{border:0!important;margin:0!important}'
      document.head.append(style)
    }
  }, [acceptPhoto])

  const pickFile = () => fileInput.current?.click()

  const onPreviewDrop = (e: DragEvent) => {
    e.preventDefault()
    setDropOver(false)
    const file = e.dataTransfer.files[0]
    if (file) void loadFile(file)
  }

  /* ----- handle ----- */

  const onHandle = (raw: string) => {
    setHandleError(null)
    const parsed = parseHandle(raw, data.platform)
    // An address stays in the field as typed, so it can be finished or corrected;
    // the card already shows the handle inside it. It tidies up on blur.
    setHandleDraft(ADDRESS.test(raw) ? raw : parsed.handle)
    setData((d) => ({ ...d, handle: parsed.handle, platform: parsed.handle ? parsed.platform : d.platform }))
  }

  const onPlatform = (platform: Platform) => {
    setHandleError(null)
    const handle = parseHandle(data.handle, platform).handle
    setHandleDraft(handle)
    setData((d) => ({ ...d, platform, handle }))
  }

  const importFromGitHub = async () => {
    if (!isValidGitHubHandle(data.handle)) {
      setHandleError(`@${data.handle} is not a GitHub username. They use only letters, numbers and hyphens.`)
      return
    }
    setImporting(true)
    setHandleError(null)
    try {
      const profile = await fetchGitHubProfile(data.handle)
      acceptPhoto(await photoFromUrl(profile.avatarUrl))
      setHandleDraft(profile.login)
      setData((d) => ({
        ...d,
        handle: profile.login,
        name: d.name.trim() ? d.name : (profile.name ?? '').slice(0, NAME_MAX),
        city: d.city.trim() ? d.city : (profile.location ?? '').slice(0, CITY_MAX),
      }))
    } catch (err) {
      const kind = err instanceof GitHubLookupError ? err.kind : 'network'
      setHandleError(
        kind === 'not-found'
          ? `No GitHub user named @${data.handle}.`
          : kind === 'rate-limited'
            ? 'GitHub is limiting requests right now. Add your photo by hand.'
            : 'Could not reach GitHub. Check your connection and try again.',
      )
    } finally {
      setImporting(false)
    }
  }

  /* ----- export ----- */

  const filename = `capy-ambassador-${data.handle.toLowerCase() || 'credential'}.png`
  const shareText = "I'm a Capy Ambassador."

  // One PNG per render state, encoded ahead of the click so share and copy stay inside the gesture.
  const cache = useRef<{ options: RenderOptions; blob: Promise<Blob>; done?: Blob } | null>(null)
  const getBlob = useCallback(() => {
    if (cache.current?.options === options) return cache.current.blob
    const canvas = document.createElement('canvas')
    renderCredential(canvas, options)
    const entry: { options: RenderOptions; blob: Promise<Blob>; done?: Blob } = { options, blob: canvasToPng(canvas) }
    entry.blob.then((b) => (entry.done = b)).catch(() => undefined)
    cache.current = entry
    return entry.blob
  }, [options])

  useEffect(() => {
    if (!ready) return
    const id = window.setTimeout(() => void getBlob(), 500)
    return () => window.clearTimeout(id)
  }, [ready, getBlob])

  const celebrate = (action: Action, next: Status) => {
    setStatus(next)
    setBurst(action)
    setReink((n) => n + 1)
    window.setTimeout(() => setBurst((b) => (b === action ? null : b)), 750)
  }

  const fail = (text: string) => setStatus({ kind: 'error', text })

  const run = async (action: Action, task: () => Promise<void>) => {
    setBusy(action)
    try {
      await task()
    } catch {
      fail('Could not render the image. Try again, or use a smaller photo.')
    } finally {
      setBusy(null)
    }
  }

  const onDownload = () =>
    run('download', async () => {
      downloadBlob(await getBlob(), filename)
      celebrate('download', { kind: 'ok', text: `Saved ${filename}.` })
    })

  const onCopy = () =>
    run('copy', async () => {
      if (await copyImage(getBlob())) celebrate('copy', { kind: 'ok', text: 'Image copied. Paste it anywhere.' })
      else fail('This browser cannot copy images. Download the PNG instead.')
    })

  const onShare = () =>
    run('share', async () => {
      const blob = cache.current?.options === options && cache.current.done ? cache.current.done : await getBlob()
      const result = await shareFile(blob, filename, `${shareText} @capydotai`)
      if (result === 'shared') celebrate('share', { kind: 'ok', text: 'Shared.' })
      else if (result === 'unsupported') fail('Sharing did not open. Download the PNG and attach it instead.')
    })

  const onPost = (network: 'x' | 'linkedin') =>
    run(network, async () => {
      const url =
        network === 'x'
          ? xIntentUrl(`${shareText} @capydotai`)
          : linkedInIntentUrl(`${shareText} https://capy.ai/ambassadors`)
      const copied = canCopyImage() && (await copyImage(getBlob()))
      if (!copied) downloadBlob(await getBlob(), filename)
      const opened = window.open(url, '_blank')
      if (opened) opened.opener = null
      celebrate(network, {
        kind: 'ok',
        text: copied
          ? `Image copied. Paste it into your post with ${PASTE_KEYS}.`
          : `Saved ${filename}. Attach it to your post.`,
        link: opened ? undefined : { label: network === 'x' ? 'Open the X composer' : 'Open LinkedIn', href: url },
      })
    })

  const onCardOnly = () =>
    run('download', async () => {
      const name = filename.replace('.png', '-card.png')
      downloadBlob(await canvasToPng(renderCardOnly(options)), name)
      setStatus({ kind: 'ok', text: `Saved ${name}.` })
    })

  const label = `Capy Ambassador credential${data.name.trim() ? ` for ${data.name.trim()}` : ''}${
    data.handle ? `, @${data.handle} on ${data.platform === 'x' ? 'X' : 'GitHub'}` : ''
  }`

  const spinner = <SpinnerIcon className="btn__icon spin" />

  return (
    <>
      <SiteHeader />
      <main>
        <div className="halftone halftone--top-right" aria-hidden="true" />
        <div className="halftone halftone--bottom-left" aria-hidden="true" />

        <section className="container intro">
          <div className="wide">
            <h1>
              Ambassador <span>credential</span>
            </h1>
            <p>Add your photo and your handle. Download a credential that is ready to post.</p>
          </div>
        </section>

        <section className="container">
          <div className="wide workbench">
            <form className="editor" onSubmit={(e) => e.preventDefault()} aria-label="Credential details">
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="visually-hidden"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void loadFile(file)
                  e.target.value = ''
                }}
              />

              <div className="editor__section">
                <h2>Photo</h2>
                <PhotoField
                  photo={photo}
                  crop={crop}
                  tone={data.tone}
                  dots={data.dots}
                  error={photoError}
                  onPick={pickFile}
                  onFile={(file) => void loadFile(file)}
                  onRemove={() => {
                    setPhoto(null)
                    setPhotoError(null)
                  }}
                  onCrop={setCrop}
                  onTone={(tone: Tone) => update('tone', tone)}
                  onDots={(dots) => update('dots', dots)}
                />
              </div>

              <div className="editor__section">
                <h2>Handle</h2>
                <Segmented legend="Network" value={data.platform} options={PLATFORMS} onChange={onPlatform} />
                <TextField
                  label={data.platform === 'x' ? 'X handle' : 'GitHub handle'}
                  prefix="@"
                  value={handleDraft}
                  onChange={onHandle}
                  onBlur={() => {
                    if (data.handle) setHandleDraft(data.handle)
                  }}
                  placeholder="handle"
                  autoCapitalize="none"
                  autoCorrect="off"
                  error={handleError}
                />
                {data.platform === 'github' ? (
                  <div className="field">
                    <Button
                      onClick={importFromGitHub}
                      disabled={importing || !data.handle}
                      icon={importing ? spinner : <GitHubLogo className="btn__icon" />}
                    >
                      {importing ? 'Importing…' : 'Import photo and name'}
                    </Button>
                    <p className="field__hint">Uses your public GitHub avatar, name and location.</p>
                  </div>
                ) : null}
              </div>

              <div className="editor__section">
                <h2>Details</h2>
                <TextField
                  label="Name"
                  value={data.name}
                  onChange={(v) => update('name', v.slice(0, NAME_MAX))}
                  placeholder="Jane Doe"
                  maxLength={NAME_MAX}
                  autoComplete="name"
                />
                <TextField
                  label="City or country"
                  optional
                  value={data.city}
                  onChange={(v) => update('city', v.slice(0, CITY_MAX))}
                  placeholder="Lima, Peru"
                  maxLength={CITY_MAX}
                />
              </div>

              <div className="editor__section">
                <h2>Backdrop</h2>
                <Segmented
                  legend="Backdrop"
                  value={data.backdrop}
                  options={BACKDROPS}
                  onChange={(backdrop) => update('backdrop', backdrop)}
                />
              </div>
            </form>

            <div className="stage">
              <h2 className="visually-hidden">Preview and export</h2>
              <div className="preview-slot">
                <div
                  className="preview"
                  data-over={dropOver}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDropOver(true)
                  }}
                  onDragLeave={() => setDropOver(false)}
                  onDrop={onPreviewDrop}
                >
                  {photo ? null : (
                    <button type="button" className="sticker" onClick={pickFile}>
                      Your face here
                    </button>
                  )}
                  <Preview options={options} label={label} reink={reink} />
                </div>
              </div>

              <div className="export">
                {/* On phones this bar sticks to the bottom edge so export is always one tap away. */}
                <div className="export__bar">
                  <div
                    className="export__status"
                    data-kind={!ready ? 'hint' : (status?.kind ?? 'info')}
                    role="status"
                    aria-live="polite"
                  >
                    {!ready ? (
                      <span>Add your name and handle to export.</span>
                    ) : status ? (
                      <>
                        {status.kind === 'ok' ? <CheckIcon /> : null}
                        <span>
                          {status.text}{' '}
                          {status.link ? (
                            <a className="link" href={status.link.href} target="_blank" rel="noreferrer">
                              {status.link.label}
                            </a>
                          ) : null}
                        </span>
                      </>
                    ) : (
                      <span>16:9 PNG at 2400 × 1350, sized for X and LinkedIn posts.</span>
                    )}
                  </div>
                  <Button
                    variant="primary"
                    onClick={onDownload}
                    disabled={!ready || busy !== null}
                    burst={burst === 'download'}
                    icon={busy === 'download' ? spinner : <DownloadIcon className="btn__icon" />}
                  >
                    Download PNG
                  </Button>
                  {nativeShare ? (
                    <Button
                      onClick={onShare}
                      disabled={!ready || busy !== null}
                      burst={burst === 'share'}
                      icon={busy === 'share' ? spinner : <ShareIcon className="btn__icon" />}
                    >
                      Share
                    </Button>
                  ) : (
                    <Button
                      onClick={onCopy}
                      disabled={!ready || busy !== null}
                      burst={burst === 'copy'}
                      icon={busy === 'copy' ? spinner : <CopyIcon className="btn__icon" />}
                    >
                      Copy image
                    </Button>
                  )}
                </div>
                <div className="export__social">
                  <Button
                    onClick={() => onPost('x')}
                    disabled={!ready || busy !== null}
                    burst={burst === 'x'}
                    icon={busy === 'x' ? spinner : <XLogo className="btn__icon" />}
                  >
                    Post on X
                  </Button>
                  <Button
                    onClick={() => onPost('linkedin')}
                    disabled={!ready || busy !== null}
                    burst={burst === 'linkedin'}
                    icon={busy === 'linkedin' ? spinner : <LinkedInLogo className="btn__icon" />}
                  >
                    Post on LinkedIn
                  </Button>
                </div>

                <p className="export__note">
                  <span>Drawn in your browser. Your photo is never uploaded.</span>
                  <button type="button" className="text-button" onClick={onCardOnly} disabled={!ready || busy !== null}>
                    Download the card only (transparent background)
                  </button>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
