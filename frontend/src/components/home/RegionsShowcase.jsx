import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { REGIONS } from '../../data/travelMeta.js';
import { Container } from '../common/Container.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { ScenicArt } from '../common/ScenicArt.jsx';
import './RegionsShowcase.css';

export function RegionsShowcase() {
  return (
    <section className="section">
      <Container>
        <SectionHeader
          eyebrow="Explore by Geography"
          title="Diverse Provinces, Endless Landscapes"
          subtitle="Choose a region to filter mountain passes, alpine valleys, heritage corridors, and coastal escapes."
        />

        <div className="grid-3">
          {REGIONS.map((region) => (
            <Link
              key={region.name}
              to={`/destinations?region=${encodeURIComponent(region.name)}`}
              className="region-tile"
            >
              <ScenicArt theme={region.theme} height={150} />
              <div className="region-tile__overlay" />
              <div className="region-tile__content">
                <div className="region-tile__top">
                  <h3>{region.name}</h3>
                  <ArrowUpRight size={18} />
                </div>
                <p className="region-tile__sub">{region.subtitle}</p>
                <span className="region-tile__highlights">{region.highlights}</span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
