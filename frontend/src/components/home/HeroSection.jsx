import { ArrowRight, Compass, ShieldCheck, Map } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { Button } from '../common/Button.jsx';
import { ScenicArt } from '../common/ScenicArt.jsx';
import './HeroSection.css';

export function HeroSection() {
  return (
    <section className="hero">
      <div className="hero__backdrop">
        <ScenicArt theme="hunza" alt="Hunza Valley Karakoram twilight" height="100%" priority />
        <div className="hero__scrim" />
      </div>

      <Container className="hero__content animate-fade-up">
        <span className="hero__eyebrow">Karakoram · Himalaya · Indus Heritage</span>
        <h1 className="hero__title">
          Discover the Soul of <span>Pakistan</span>
        </h1>
        <p className="hero__subtitle">
          From granite spires above Hunza and turquoise glacial lakes in Skardu to Mughal
          courtyards in Lahore and wild Arabian Sea cliffs—journey with local guides who know every
          pass and story.
        </p>

        <div className="hero__actions">
          <Button to="/destinations" variant="accent" size="lg">
            Explore Destinations <ArrowRight size={18} />
          </Button>
          <Button to="/tours" variant="ghost-inverse" size="lg">
            Signature Tours
          </Button>
        </div>

        <div className="hero__stats">
          <div className="hero__stat">
            <Compass size={20} />
            <div>
              <strong>5 of 14</strong>
              <span>8,000m+ Global Peaks</span>
            </div>
          </div>
          <div className="hero__stat">
            <Map size={20} />
            <div>
              <strong>7 Regions</strong>
              <span>Mountains to Arabian Coast</span>
            </div>
          </div>
          <div className="hero__stat">
            <ShieldCheck size={20} />
            <div>
              <strong>100% Local</strong>
              <span>Certified Mountain & Heritage Guides</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
