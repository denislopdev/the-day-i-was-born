import { siteConfig } from '../../config/site'
import { t } from '../../i18n'

export function Footer() {
  const m = t()
  const donateConfigured = Boolean(siteConfig.donationUrl.trim())

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__brand">{m.brand}</p>
        <p>{m.footer.author.replace('{author}', siteConfig.author)}</p>
        <p>{m.footer.privacy}</p>
        <p>{m.footer.sources}</p>
        <p className="site-footer__donate">
          {donateConfigured ? (
            <a href={siteConfig.donationUrl} rel="noopener noreferrer" target="_blank">
              {siteConfig.donationLabel || m.footer.donate}
            </a>
          ) : (
            <span className="muted">{m.footer.donateUnset}</span>
          )}
        </p>
      </div>
    </footer>
  )
}
