import { HomeLink, NavLinks } from './NavLinks';

/**
 * The floating menu: across the top on wide screens, and along the bottom, as icons within reach
 * of a thumb, below 900px. It is one list; the stylesheet moves it.
 */
export function Navbar() {
  return (
    <header className="site-header">
      <div className="site-bar">
        <div className="site-pill">
          <HomeLink />
          <span className="site-pill-divider" aria-hidden="true" />
          <nav aria-label="Main navigation" className="site-nav-links">
            <NavLinks />
          </nav>
        </div>
      </div>
    </header>
  );
}
