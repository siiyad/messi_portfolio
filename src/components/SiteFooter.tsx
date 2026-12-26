import { Link } from 'react-router-dom';
import { SITE, FOOTER_LINKS } from '../data/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <p className="footer-mark">
              Messi Legacy
              <span>An exhibition in four chapters</span>
            </p>
            <p className="footer-tagline">
              An immersive 3D exhibition built from verified photographs, silent archive footage
              and reconciled career records. No invented statistics, no substituted players.
            </p>
          </div>

          <div className="footer-columns">
            <div>
              <p className="footer-col-title">Chapters</p>
              {FOOTER_LINKS.chapters.map((item) => (
                <Link className="footer-link" to={item.to} key={item.chapter}>
                  {item.label}
                </Link>
              ))}
            </div>
            <div>
              <p className="footer-col-title">Reference</p>
              {FOOTER_LINKS.reference.map((item) => (
                <Link className="footer-link" to={item.to} key={item.label}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026{' '}
            <a href={SITE.creator.url} target="_blank" rel="noreferrer">
              {SITE.creator.name}
            </a>
            . Last verified {SITE.lastVerified}.
          </span>
          <span>
            An independent editorial project. Not affiliated with Lionel Messi, AFA, FC Barcelona,
            Paris Saint-Germain or Inter Miami CF.
          </span>
        </div>
      </div>
    </footer>
  );
}
