import { ArrowRight } from 'lucide-react';
import { Container } from '../common/Container.jsx';
import { SectionHeader } from '../common/SectionHeader.jsx';
import { Button } from '../common/Button.jsx';
import { LoadingSpinner } from '../common/LoadingSpinner.jsx';
import { HotelCard } from '../hotels/HotelCard.jsx';

export function FeaturedHotels({ hotels, loading, error }) {
  return (
    <section className="section section--muted">
      <Container>
        <SectionHeader
          eyebrow="Sanctuaries & Palaces"
          title="Handpicked Luxury Stays"
          subtitle="Stay in glass-walled Attabad Lake suites, restored 17th-century Balti royal palaces, and historic Lahore havelis."
          action={
            <Button to="/hotels" variant="outline" size="md">
              Explore All Hotels <ArrowRight size={16} />
            </Button>
          }
        />

        {loading && <LoadingSpinner label="Loading luxury stays..." />}
        {error && <div className="alert alert--error">{error}</div>}
        {!loading && !error && (
          <div className="grid-3">
            {(hotels || []).slice(0, 3).map((hotel) => (
              <HotelCard key={hotel._id || hotel.slug} hotel={hotel} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
