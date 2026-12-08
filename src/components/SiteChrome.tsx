import headerLogo from '../assets/capy-logo-header.svg?raw'
import footerLogo from '../assets/capy-logo-dark.svg'

const CAPY = 'https://capy.ai/'
const PROGRAM = 'https://capy.ai/ambassadors'

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        {/* Capy's own header logo, inlined so its hover faces can animate. */}
        <a className="logo-link" href={CAPY} aria-label="Capy, capy.ai" dangerouslySetInnerHTML={{ __html: headerLogo }} />
        <nav className="site-header__nav" aria-label="Capy">
          <a className="nav-link" href={PROGRAM}>
            Ambassador program
          </a>
          <a className="btn btn--inverse" href={`${PROGRAM}#apply`}>
            Apply now
          </a>
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <img src={footerLogo} alt="Capy" width={213} height={61} />
          {/* Owner decision pending: say here whether Capy or its community runs this page. */}
          <p>A credential tool for Capy ambassadors. The Capy name and logo belong to Capy.</p>
        </div>
        <ul className="site-footer__links">
          <li>
            <a href={CAPY}>capy.ai</a>
          </li>
          <li>
            <a href={PROGRAM}>Ambassador program</a>
          </li>
          <li>
            <a href="https://x.com/capydotai">@capydotai on X</a>
          </li>
        </ul>
      </div>
    </footer>
  )
}
