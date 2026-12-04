import { CULTURAL_PILLARS } from '../../data/travelMeta.js';
import { Container } from '../common/Container.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { Button } from '../common/Button.jsx';
import './CulturalHighlights.css';

export function CulturalHighlights() {
  return (
    <section className="section section--dark">
      <Container>
        <SectionHeader
          eyebrow="Why Pakistan"
          title="Where Ancient Trade Routes Meet Alpine Frontiers"
          subtitle="Every province reveals a distinct chapter of South Asian architecture, mountain hospitality, and geological drama."
          action={
            <Button to="/about" variant="ghost-inverse" size="md">
              Read Travel Guide
            </Button>
          }
        />

        <div className="grid-3">
          {CULTURAL_PILLARS.map((pillar) => (
            <article key={pillar.title} className="pillar-card">
              <span className="pillar-card__tag">{pillar.tag}</span>
              <h3 className="pillar-card__title">{pillar.title}</h3>
              <p className="pillar-card__desc">{pillar.description}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
