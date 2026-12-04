import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Mountain,
  Calendar,
  Compass,
  CheckCircle2,
  Lightbulb,
  Plane,
  Car,
  Wallet,
  Building2,
  Navigation,
} from 'lucide-react';
import { Container } from '../components/common/Container.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { ScenicArt } from '../components/common/ScenicArt.jsx';
import { PackageCard } from '../components/packages/PackageCard.jsx';
import { HotelCard } from '../components/hotels/HotelCard.jsx';
import { BookingModal } from '../components/packages/BookingModal.jsx';
import { DestinationReviews } from '../components/destinations/DestinationReviews.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchDestinationBySlug } from '../services/destinationService.js';
import './DestinationDetailPage.css';

export function DestinationDetailPage() {
  const { slug } = useParams();
  const [selectedPackage, setSelectedPackage] = useState(null);

  const { data, loading, error, setData } = useAsync(
    () => fetchDestinationBySlug(slug),
    [slug]
  );

  if (loading) {
    return (
      <section className="section">
        <Container>
          <LoadingSpinner label="Loading destination guide..." />
        </Container>
      </section>
    );
  }

  if (error || !data?.destination) {
    return (
      <section className="section">
        <Container>
          <div className="alert alert--error">{error || 'Destination not found'}</div>
          <div style={{ marginTop: '1.5rem' }}>
            <Link to="/destinations" className="detail-back">
              <ArrowLeft size={16} /> Back to all destinations
            </Link>
          </div>
        </Container>
      </section>
    );
  }

  const { destination, packages = [], reviews = [], hotels = [] } = data;
  const loc = destination.locationInfo || {};
  const budget = destination.estimatedBudget || {};

  const handleReviewAdded = (newReview) => {
    setData((prev) => ({
      ...prev,
      reviews: [newReview, ...(prev?.reviews || [])],
    }));
  };

  return (
    <>
      <section className="detail-hero">
        <ScenicArt theme={destination.visualTheme} alt={destination.name} height={410} />
        <div className="detail-hero__scrim" />
        <Container className="detail-hero__content">
          <Link to="/destinations" className="detail-hero__back">
            <ArrowLeft size={16} /> All Destinations
          </Link>
          <div className="detail-hero__badges">
            <Badge tone="accent">{destination.category}</Badge>
            <Badge tone="primary">{destination.difficulty}</Badge>
          </div>
          <h1>{destination.name}</h1>
          <p className="detail-hero__tagline">{destination.tagline}</p>
        </Container>
      </section>

      <section className="section">
        <Container>
          <div className="detail-facts">
            <div className="detail-fact">
              <MapPin size={18} />
              <div>
                <span>Province / Region</span>
                <strong>{destination.region}</strong>
              </div>
            </div>
            <div className="detail-fact">
              <Mountain size={18} />
              <div>
                <span>Elevation</span>
                <strong>{destination.altitudeMeters.toLocaleString()} m</strong>
              </div>
            </div>
            <div className="detail-fact">
              <Calendar size={18} />
              <div>
                <span>Best Visiting Season</span>
                <strong>{destination.bestSeason}</strong>
              </div>
            </div>
            <div className="detail-fact">
              <Compass size={18} />
              <div>
                <span>Recommended Stay</span>
                <strong>{destination.estimatedDays} Days</strong>
              </div>
            </div>
          </div>

          <div className="detail-grid">
            <div className="detail-overview">
              <h2>About {destination.name}</h2>
              <p>{destination.description}</p>

              <h3>Popular Attractions</h3>
              <ul className="detail-list">
                {destination.highlights.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={17} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {destination.nearbyAttractions?.length > 0 && (
                <div className="detail-nearby">
                  <h3>Nearby Attractions &amp; Day Excursions</h3>
                  <div className="detail-nearby__chips">
                    {destination.nearbyAttractions.map((spot) => (
                      <span key={spot} className="detail-nearby__chip">
                        <Navigation size={13} /> {spot}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="detail-sidebar">
              <div className="detail-box detail-box--location">
                <h3>
                  <MapPin size={18} /> Location &amp; Access
                </h3>
                <ul className="detail-location-list">
                  {loc.district && (
                    <li>
                      <Compass size={15} />
                      <span>
                        <strong>District:</strong> {loc.district}
                      </span>
                    </li>
                  )}
                  {loc.nearestAirport && (
                    <li>
                      <Plane size={15} />
                      <span>
                        <strong>Nearest Airport:</strong> {loc.nearestAirport}
                      </span>
                    </li>
                  )}
                  {loc.distanceFromIslamabad && (
                    <li>
                      <Car size={15} />
                      <span>
                        <strong>From Islamabad:</strong> {loc.distanceFromIslamabad}
                      </span>
                    </li>
                  )}
                  {loc.accessNote && <li className="detail-location-note">{loc.accessNote}</li>}
                </ul>
              </div>

              {budget.midRangePerDayUsd && (
                <div className="detail-box detail-box--budget">
                  <h3>
                    <Wallet size={18} /> Estimated Daily Budget
                  </h3>
                  <div className="budget-tiers">
                    <div>
                      <span>Explorer</span>
                      <strong>${budget.budgetPerDayUsd}/day</strong>
                    </div>
                    <div>
                      <span>Comfort</span>
                      <strong>${budget.midRangePerDayUsd}/day</strong>
                    </div>
                    <div>
                      <span>Luxury</span>
                      <strong>${budget.luxuryPerDayUsd}/day</strong>
                    </div>
                  </div>
                  {budget.summary && <p className="budget-summary">{budget.summary}</p>}
                </div>
              )}

              <div className="detail-tips">
                <h3>
                  <Lightbulb size={18} /> Essential Travel Tips
                </h3>
                <ul>
                  {destination.travelTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>

          {(destination.recommendedHotels?.length > 0 || hotels.length > 0) && (
            <div className="detail-section">
              <h2 className="detail-section__title">
                Recommended Hotels &amp; Stays Near {destination.name}
              </h2>

              {destination.recommendedHotels?.length > 0 && (
                <div className="detail-hotel-list">
                  {destination.recommendedHotels.map((h) => (
                    <div key={h.name} className="detail-hotel-pill">
                      <Building2 size={18} />
                      <div>
                        <strong>{h.name}</strong>
                        <span>
                          {h.tier} · ~${h.approxRateUsd} / night
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {hotels.length > 0 && (
                <div className="grid-3" style={{ marginTop: 'var(--space-6)' }}>
                  {hotels.map((hotel) => (
                    <HotelCard key={hotel._id || hotel.slug} hotel={hotel} />
                  ))}
                </div>
              )}
            </div>
          )}

          {packages.length > 0 && (
            <div className="detail-section">
              <h2 className="detail-section__title">Guided Tours Featuring {destination.name}</h2>
              <div className="grid-3">
                {packages.map((pkg) => (
                  <PackageCard
                    key={pkg._id || pkg.slug}
                    tourPackage={pkg}
                    onBook={(selected) => setSelectedPackage(selected)}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="detail-section">
            <DestinationReviews
              destinationSlug={destination.slug}
              reviews={reviews}
              onReviewAdded={handleReviewAdded}
            />
          </div>
        </Container>
      </section>

      <BookingModal
        tourPackage={selectedPackage}
        isOpen={Boolean(selectedPackage)}
        onClose={() => setSelectedPackage(null)}
      />
    </>
  );
}
