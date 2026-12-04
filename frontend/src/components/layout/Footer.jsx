import { Link } from 'react-router-dom';
import { Mountain, Mail, MapPin, Phone } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <Container>
        <div className="footer__grid">
          <div className="footer__brand-col">
            <Link to="/" className="footer__brand">
              <span className="footer__logo">
                <Mountain size={19} />
              </span>
              <span>Explore Pakistan</span>
            </Link>
            <p className="footer__summary">
              Luxury expeditions, boutique mountain palaces, and private cultural journeys across
              Pakistan’s Karakoram peaks, emerald valleys, and historic Silk Road cities.
            </p>
          </div>

          <div>
            <h4 className="footer__heading">Discover</h4>
            <ul className="footer__links">
              <li><Link to="/destinations">Destinations</Link></li>
              <li><Link to="/hotels">Luxury Hotels</Link></li>
              <li><Link to="/tours">Guided Tours</Link></li>
              <li><Link to="/ai-assistant">AI Travel Assistant</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">Company</h4>
            <ul className="footer__links">
              <li><Link to="/book">Book a Tour</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact Concierge</Link></li>
              <li><Link to="/admin">Admin Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer__heading">Islamabad Concierge</h4>
            <ul className="footer__contact">
              <li>
                <MapPin size={16} />
                <span>Kohsar Road, Sector F-7, Islamabad</span>
              </li>
              <li>
                <Mail size={16} />
                <span>concierge@explorepakistan.travel</span>
              </li>
              <li>
                <Phone size={16} />
                <span>+92 51 555 0194</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>&copy; {new Date().getFullYear()} Explore Pakistan. Luxury Mountain &amp; Heritage Travel.</p>
          <p>Peak Windows · Apr – Oct (Karakoram &amp; Himalaya) · Oct – Mar (Mughal Plains &amp; Coast)</p>
        </div>
      </Container>
    </footer>
  );
}
