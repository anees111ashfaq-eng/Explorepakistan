import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Mountain, Sparkles, Menu, X } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { Button } from '../common/Button.jsx';
import './Navbar.css';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/hotels', label: 'Hotels' },
  { to: '/tours', label: 'Tours' },
  { to: '/book', label: 'Book' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Container className="navbar__inner">
        <Link to="/" className="navbar__brand" onClick={closeMenu}>
          <span className="navbar__logo-mark">
            <Mountain size={20} />
          </span>
          <span className="navbar__brand-text">
            Explore <strong>Pakistan</strong>
          </span>
        </Link>

        <nav className={`navbar__nav ${menuOpen ? 'navbar__nav--open' : ''}`} aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={closeMenu}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              {link.label}
            </NavLink>
          ))}
          <div className="navbar__mobile-cta">
            <Button to="/ai-assistant" variant="accent" size="md" onClick={closeMenu}>
              <Sparkles size={16} /> AI Travel Assistant
            </Button>
          </div>
        </nav>

        <div className="navbar__actions">
          <Button to="/ai-assistant" variant="primary" size="sm" className="navbar__desktop-cta">
            <Sparkles size={15} /> AI Assistant
          </Button>
          <button
            type="button"
            className="navbar__toggle"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </Container>
    </header>
  );
}
