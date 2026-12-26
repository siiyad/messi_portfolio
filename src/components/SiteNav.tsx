import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getChapterByPath } from '../data/chapters';
import { NAV_ITEMS, SITE } from '../data/site';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';

const isActivePath = (to: string, pathname: string): boolean => {
  if (to === '/') return pathname === '/' || pathname.startsWith('/argentina');
  return pathname.startsWith(to);
};

export function SiteNav() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useLockBodyScroll(menuOpen);

  const onCredits = location.pathname.startsWith('/credits');
  const chapter = getChapterByPath(location.pathname);
  const subtitle = onCredits ? 'CREDITS · SOURCES' : chapter.identitySubtitle;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const dialog = menuRef.current;
    if (!dialog) return;
    if (menuOpen && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
    if (!menuOpen && dialog.open) dialog.close();
  }, [menuOpen]);

  return (
    <>
      <header
        className="site-nav"
        data-scrolled={scrolled ? 'true' : 'false'}
      >
        <div className="container nav-inner">
          <Link className="nav-brand" to="/" aria-label={`${SITE.name} — home`}>
            <span className="nav-brand-name">Messi Legacy</span>
            <span className="nav-brand-rule" aria-hidden="true" />
            <span className="nav-subtitle">{subtitle}</span>
          </Link>

          <nav className="nav-links" aria-label="Chapters">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(item.to, location.pathname);
              return (
                <Link
                  className="nav-link"
                  to={item.to}
                  key={item.chapter}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              className="nav-link"
              to="/credits"
              aria-current={onCredits ? 'page' : undefined}
            >
              Credits
            </Link>
          </nav>

          <div className="nav-meta">
            <button
              type="button"
              className="nav-menu-button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span aria-hidden="true" />
              Menu
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={menuRef}
        id="mobile-menu"
        className="mobile-menu"
        aria-label="Site menu"
        onClose={() => setMenuOpen(false)}
      >
        <div className="mobile-menu-head">
          <span className="nav-brand">
            <span className="nav-brand-name">Messi Legacy</span>
            <span className="nav-brand-rule" aria-hidden="true" />
            <span className="nav-subtitle">{subtitle}</span>
          </span>
          <button
            ref={closeRef}
            type="button"
            className="mobile-menu-close"
            onClick={() => setMenuOpen(false)}
          >
            Close
          </button>
        </div>

        <nav className="mobile-menu-links" aria-label="Chapters">
          {NAV_ITEMS.map((item, index) => {
            const active = isActivePath(item.to, location.pathname);
            return (
              <Link
                className="mobile-menu-link"
                to={item.to}
                key={item.chapter}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                <small>{String(index + 1).padStart(2, '0')}</small>
                <span>{item.label}</span>
                <em>{active ? 'You are here' : 'Chapter'}</em>
              </Link>
            );
          })}
          <Link
            className="mobile-menu-link"
            to="/credits"
            aria-current={onCredits ? 'page' : undefined}
            onClick={() => setMenuOpen(false)}
          >
            <small>05</small>
            <span>Credits</span>
            <em>{onCredits ? 'You are here' : 'Reference'}</em>
          </Link>
        </nav>

        <div className="mobile-menu-footer">
          <p>{SITE.tagline}</p>
          <p>Last verified {SITE.lastVerified}.</p>
        </div>
      </dialog>
    </>
  );
}
