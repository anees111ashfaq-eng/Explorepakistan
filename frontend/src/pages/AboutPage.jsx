import { Calendar, Compass, ShieldCheck, Award } from 'lucide-react';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { Button } from '../components/common/Button.jsx';
import { ScenicArt } from '../components/common/ScenicArt.jsx';
import './AboutPage.css';

const SEASONS = [
  {
    season: 'Spring (March – May)',
    details:
      'Apricot and cherry blossoms paint Hunza and Skardu valleys pink while Swat and Neelum rivers swell with snowmelt.',
  },
  {
    season: 'Summer (June – August)',
    details:
      'High mountain passes including Babusar Top, Khunjerab Pass, and Deosai Plains open for alpine trekking and glacial lakes.',
  },
  {
    season: 'Autumn (September – November)',
    details:
      'Crisp golden poplar foliage across Gilgit-Baltistan and ideal trekking visibility beneath Nanga Parbat and K2.',
  },
  {
    season: 'Winter (December – February)',
    details:
      'Comfortable daytime weather across Lahore, Taxila, Mohenjo-daro, and the Makran Coast, plus skiing in Malam Jabba.',
  },
];

export function AboutPage() {
  return (
    <>
      <section className="section">
        <Container>
          <div className="about-hero">
            <div>
              <SectionHeader
                eyebrow="About Explore Pakistan"
                title="Curating Authentic Mountain & Heritage Journeys"
                subtitle="Founded by mountain guides, cultural historians, and hospitality specialists in Islamabad, Explore Pakistan connects discerning travelers with the soul of our seven provinces."
              />
              <div className="about-cta__actions" style={{ justifyContent: 'flex-start' }}>
                <Button to="/tours" variant="primary">
                  Explore Signature Tours
                </Button>
                <Button to="/contact" variant="outline">
                  Speak With Concierge
                </Button>
              </div>
            </div>
            <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-lg)' }}>
              <ScenicArt theme="skardu" alt="Skardu alpine lake in Pakistan" height={340} />
            </div>
          </div>

          <div className="about-highlights" style={{ marginTop: 'var(--space-12)' }}>
            <article className="about-card">
              <Award size={22} />
              <h3>Boutique Curation</h3>
              <p>
                Every lodge, heritage palace, and mountain driver is personally vetted by our
                Islamabad travel studio for safety and warmth.
              </p>
            </article>
            <article className="about-card">
              <Compass size={22} />
              <h3>Local Expertise</h3>
              <p>
                Seamless domestic flights to Gilgit and Skardu paired with seasoned Karakoram
                drivers who know every mountain pass.
              </p>
            </article>
            <article className="about-card">
              <ShieldCheck size={22} />
              <h3>Responsible Impact</h3>
              <p>
                We invest directly in local Balti, Wakhi, and Punjabi heritage artisans and
                community-owned eco-lodges.
              </p>
            </article>
          </div>
        </Container>
      </section>

      <section className="section section--muted">
        <Container narrow>
          <SectionHeader
            eyebrow="When to Visit"
            title="Pakistan Through the Four Seasons"
            subtitle="Plan your journey around Pakistan’s dramatic north–south seasonal rhythm."
          />
          <div className="grid-2">
            {SEASONS.map((item) => (
              <article key={item.season} className="season-card">
                <Calendar size={18} style={{ color: 'var(--color-accent-dark)', marginBottom: '0.5rem' }} />
                <h3>{item.season}</h3>
                <p>{item.details}</p>
              </article>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
