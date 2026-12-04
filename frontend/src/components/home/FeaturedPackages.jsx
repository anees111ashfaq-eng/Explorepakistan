import { ArrowRight } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { Button } from '../common/Button.jsx';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { PackageCard } from '../packages/PackageCard.jsx';

export function FeaturedPackages({ packages, loading, error, onBook }) {
  return (
    <section className="section">
      <Container>
        <SectionHeader
          eyebrow="Curated Expeditions"
          title="Small-Group & Private Tour Packages"
          subtitle="Thoughtfully paced itineraries with trusted local transport, boutique lodges, and seasoned guides."
          action={
            <Button to="/tours" variant="outline" size="md">
              Compare All Tours <ArrowRight size={16} />
            </Button>
          }
        />

        {loading && <LoadingSpinner label="Loading tour packages..." />}
        {error && <div className="alert alert--error">{error}</div>}
        {!loading && !error && (
          <div className="grid-3">
            {(packages || []).slice(0, 3).map((pkg) => (
              <PackageCard key={pkg._id || pkg.slug} tourPackage={pkg} onBook={onBook} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
