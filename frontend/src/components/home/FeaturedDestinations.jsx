import { ArrowRight } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { Button } from '../common/Button.jsx';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { DestinationCard } from '../destinations/DestinationCard.jsx';

export function FeaturedDestinations({ destinations, loading, error }) {
  return (
    <section className="section section--muted">
      <Container>
        <SectionHeader
          eyebrow="Iconic Stops"
          title="Featured Destinations"
          subtitle="Hand-picked valleys, high-altitude sanctuaries, and living heritage cities loved by travelers."
          action={
            <Button to="/destinations" variant="outline" size="md">
              All Destinations <ArrowRight size={16} />
            </Button>
          }
        />

        {loading && <LoadingSpinner label="Loading destinations..." />}
        {error && <div className="alert alert--error">{error}</div>}
        {!loading && !error && (
          <div className="grid-3">
            {(destinations || []).slice(0, 6).map((dest) => (
              <DestinationCard key={dest._id || dest.slug} destination={dest} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
