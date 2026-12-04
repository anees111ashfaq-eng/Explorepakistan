import { useState } from 'react';
import { HeroSection } from '../components/home/HeroSection.jsx';
import { RegionsShowcase } from '../components/home/RegionsShowcase.jsx';
import { FeaturedDestinations } from '../components/home/FeaturedDestinations.jsx';
import { FeaturedHotels } from '../components/home/FeaturedHotels.jsx';
import { FeaturedPackages } from '../components/home/FeaturedPackages.jsx';
import { AiConciergeBanner } from '../components/home/AiConciergeBanner.jsx';
import { CulturalHighlights } from '../components/home/CulturalHighlights.jsx';
import { TestimonialsSection } from '../components/home/TestimonialsSection.jsx';
import { BookingModal } from '../components/packages/BookingModal.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchDestinations } from '../services/destinationService.js';
import { fetchHotels } from '../services/hotelService.js';
import { fetchPackages } from '../services/packageService.js';
import { fetchReviews } from '../services/reviewService.js';

export function HomePage() {
  const [selectedPackage, setSelectedPackage] = useState(null);

  const destinationsState = useAsync(() => fetchDestinations({ featured: true }), []);
  const hotelsState = useAsync(() => fetchHotels({ featured: true }), []);
  const packagesState = useAsync(() => fetchPackages({ featured: true }), []);
  const reviewsState = useAsync(() => fetchReviews({ limit: 3 }), []);

  return (
    <>
      <HeroSection />
      <RegionsShowcase />
      <FeaturedDestinations
        destinations={destinationsState.data}
        loading={destinationsState.loading}
        error={destinationsState.error}
      />
      <AiConciergeBanner />
      <FeaturedHotels
        hotels={hotelsState.data}
        loading={hotelsState.loading}
        error={hotelsState.error}
      />
      <FeaturedPackages
        packages={packagesState.data}
        loading={packagesState.loading}
        error={packagesState.error}
        onBook={(pkg) => setSelectedPackage(pkg)}
      />
      <CulturalHighlights />
      <TestimonialsSection reviews={reviewsState.data} />

      <BookingModal
        tourPackage={selectedPackage}
        isOpen={Boolean(selectedPackage)}
        onClose={() => setSelectedPackage(null)}
      />
    </>
  );
}
