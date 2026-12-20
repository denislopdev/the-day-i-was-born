import { siteConfig } from '../../config/site'
import { t } from '../../i18n'

export function Footer() {
  const m = t()
  const donateConfigured = Boolean(siteConfig.donationUrl.trim())

  return (
    <footer className="site-footer">
      <p>{m.footer.author.replace('{author}', siteConfig.author)}</p>
      {donateConfigured ? (
        <p>
          <a href={siteConfig.donationUrl} rel="noopener noreferrer" target="_blank">
            {siteConfig.donationLabel || m.footer.donate}
          </a>
        </p>
      ) : null}
      <p className="site-footer__quiet">{m.footer.privacy}</p>
    </footer>
  )
}
