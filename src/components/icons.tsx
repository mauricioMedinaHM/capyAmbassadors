/**
 * Icons. Check, Close, Reset, Spinner, XLogo, LinkedInLogo and Burst are
 * copied from capy.ai. The rest are drawn to the same grammar (24 grid,
 * 2px round stroke) because Capy's set has no equivalent.
 */
import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const base = { 'aria-hidden': true, focusable: false } as const
const stroke = {
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} strokeWidth={2.75} />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M5 5L19 19M19 5L5 19" {...stroke} />
    </svg>
  )
}

export function ResetIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 14 14" {...props}>
      <path
        d="M2.5 7C2.5 9.48528 4.51472 11.5 7 11.5C9.48528 11.5 11.5 9.48528 11.5 7C11.5 4.51472 9.48528 2.5 7 2.5C5.40879 2.5 4.00852 3.32376 3.19629 4.5625"
        {...stroke}
        strokeWidth={1.25}
      />
      <path d="M3 2V4.75H5.75" {...stroke} strokeWidth={1.25} />
    </svg>
  )
}

export function SpinnerIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 18 18" {...props}>
      <path
        d="M15.736 8.99176C15.736 12.7164 12.7166 15.7357 8.992 15.7357C5.26742 15.7357 2.24805 12.7164 2.24805 8.99176C2.24805 5.26718 5.26742 2.2478 8.992 2.2478C12.7166 2.2478 15.736 5.26718 15.736 8.99176Z"
        stroke="currentColor"
        strokeOpacity={0.3}
        strokeWidth={1.5}
      />
      <path d="M15.6947 9.74097C15.3491 12.8669 12.8671 15.3489 9.74121 15.6945" stroke="currentColor" strokeLinecap="round" strokeWidth={1.5} />
    </svg>
  )
}

export function XLogo(props: IconProps) {
  return (
    <svg {...base} viewBox="0 0 24 24" {...props}>
      <path
        d="M13.2 10.4 20.4 2h-1.7l-6.3 7.3L7.4 2H1.6l7.6 11-7.6 8.8h1.7l6.6-7.7 5.3 7.7h5.8l-7.8-11.4Zm-2.4 2.7-.8-1.1L4 3.3h2.6l4.9 7 .8 1.1 6.4 9.1h-2.6l-5.3-7.4Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function LinkedInLogo(props: IconProps) {
  return (
    <svg {...base} viewBox="0 0 24 24" {...props}>
      <path
        d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2Zm1.8 13H3.5V9h3.6v11.4Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function GitHubLogo(props: IconProps) {
  return (
    <svg {...base} viewBox="0 0 16 16" {...props}>
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  )
}

export function DownloadIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" {...stroke} />
    </svg>
  )
}

export function UploadIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M12 15.5v-11M7.5 9 12 4.5 16.5 9M5 19.5h14" {...stroke} />
    </svg>
  )
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 24 24" {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2.5" {...stroke} />
      <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" {...stroke} />
    </svg>
  )
}

export function ShareIcon(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 24 24" {...props}>
      <path d="M12 14.5V3.5M8 7l4-3.5L16 7M8 11H6.5a2 2 0 0 0-2 2v5.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V13a2 2 0 0 0-2-2H16" {...stroke} />
    </svg>
  )
}

export function Burst(props: IconProps) {
  return (
    <svg {...base} fill="none" viewBox="0 0 32 32" {...props}>
      <path d="M5 14L3 3M13 20L22 5M19 27L30 22" stroke="currentColor" strokeLinecap="round" strokeWidth={2.5} />
    </svg>
  )
}
