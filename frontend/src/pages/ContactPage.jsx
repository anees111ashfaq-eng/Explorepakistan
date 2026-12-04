import { MapPin, Mail, Phone, Clock, Sparkles } from 'lucide-react';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { Button } from '../components/common/Button.jsx';
import { InquiryForm } from '../components/contact/InquiryForm.jsx';
import './ContactPage.css';

export function ContactPage() {
  return (
    <section className="section section--muted">
      <Container>
        <SectionHeader
          eyebrow="Private Travel Desk"
          title="Contact Our Islamabad Concierge"
          subtitle="Whether you are booking a helicopter transfer in Gilgit-Baltistan or a private heritage tour in Lahore, our specialists are ready to assist."
        />

        <div className="contact-grid">
          <aside className="contact-aside">
            <div className="contact-card">
              <h3>Concierge Headquarters</h3>
              <ul className="contact-list">
                <li>
                  <MapPin size={18} />
                  <div>
                    <strong>Islamabad Travel Studio</strong>
                    <span>House 14, Kohsar Road, Sector F-7/2, Islamabad</span>
                  </div>
                </li>
                <li>
                  <Mail size={18} />
                  <div>
                    <strong>Email Desk</strong>
                    <span>concierge@explorepakistan.travel</span>
                  </div>
                </li>
                <li>
                  <Phone size={18} />
                  <div>
                    <strong>Direct &amp; WhatsApp</strong>
                    <span>+92 51 555 0194</span>
                  </div>
                </li>
                <li>
                  <Clock size={18} />
                  <div>
                    <strong>Concierge Hours</strong>
                    <span>Mon – Sat · 09:00 AM – 08:00 PM PKT</span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="contact-ai-box">
              <Sparkles size={20} />
              <h4>Want an instant itinerary draft first?</h4>
              <p>Try our Gemini-powered AI Travel Assistant for real-time route suggestions.</p>
              <Button to="/ai-assistant" variant="accent" size="sm">
                Open AI Travel Assistant
              </Button>
            </div>
          </aside>

          <div>
            <InquiryForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
