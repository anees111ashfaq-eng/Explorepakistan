import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Button } from '../components/common/Button.jsx';
import { DestinationFilters } from '../components/destinations/DestinationFilters.jsx';
import { DestinationCard } from '../components/destinations/DestinationCard.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { fetchDestinations } from '../services/destinationService.js';

export function DestinationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    region: searchParams.get('region') || 'All',
    category: searchParams.get('category') || 'All',
    difficulty: searchParams.get('difficulty') || 'All',
  });

  const debouncedSearch = useDebounce(filters.search, 250);

  useEffect(() => {
    const next = new URLSearchParams();
    if (filters.region !== 'All') next.set('region', filters.region);
    if (filters.category !== 'All') next.set('category', filters.category);
    if (filters.difficulty !== 'All') next.set('difficulty', filters.difficulty);
    if (filters.search.trim()) next.set('search', filters.search.trim());
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  const { data: destinations, loading, error } = useAsync(
    () =>
      fetchDestinations({
        region: filters.region,
        category: filters.category,
        difficulty: filters.difficulty,
        search: debouncedSearch,
      }),
    [filters.region, filters.category, filters.difficulty, debouncedSearch]
  );

  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setFilters({
      search: '',
      region: 'All',
      category: 'All',
      difficulty: 'All',
    });
  };

  return (
    <section className="section">
      <Container>
        <SectionHeader
          eyebrow="Explore Pakistan"
          title="Destinations Across Seven Regions"
          subtitle="Filter by province, landscape category, or difficulty level to discover your next stop."
        />

        <DestinationFilters filters={filters} onChange={handleChange} onReset={handleReset} />

        {loading && <LoadingSpinner label="Searching destinations..." />}
        {error && <div className="alert alert--error">{error}</div>}

        {!loading && !error && destinations?.length === 0 && (
          <EmptyState
            title="No destinations matched your filters"
            description="Try clearing a filter or searching for Hunza, Skardu, Swat, or Lahore."
            action={
              <Button variant="outline" onClick={handleReset}>
                Clear All Filters
              </Button>
            }
          />
        )}

        {!loading && !error && destinations?.length > 0 && (
          <div className="grid-3">
            {destinations.map((dest) => (
              <DestinationCard key={dest._id || dest.slug} destination={dest} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
