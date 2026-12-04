import { useState } from 'react';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { Button } from '../components/common/Button.jsx';
import { PackageCard } from '../components/packages/PackageCard.jsx';
import { BookingModal } from '../components/packages/BookingModal.jsx';
import { DIFFICULTY_FILTER_OPTIONS } from '../data/travelMeta.js';
import { useAsync } from '../hooks/useAsync.js';
import { fetchPackages } from '../services/packageService.js';

export function ToursPage() {
  const [difficulty, setDifficulty] = useState('All');
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [previewPackage, setPreviewPackage] = useState(null);

  const { data: packages, loading, error } = useAsync(
    () => fetchPackages({ difficulty }),
    [difficulty]
  );

  return (
    <section className="section">
      <Container>
        <SectionHeader
          eyebrow="Private & Small-Group Expeditions"
          title="Signature Pakistan Tours"
          subtitle="Thoughtfully paced itineraries with private 4x4 transport, boutique stays, and certified mountain guides."
          action={
            <select
              className="form-control"
              style={{ minWidth: '195px' }}
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              aria-label="Filter tours by difficulty"
            >
              {DIFFICULTY_FILTER_OPTIONS.map((level) => (
                <option key={level} value={level}>
                  {level === 'All' ? 'All Difficulty Levels' : level}
                </option>
              ))}
            </select>
          }
        />

        {loading && <LoadingSpinner label="Loading signature tours..." />}
        {error && <div className="alert alert--error">{error}</div>}

        {!loading && !error && packages?.length === 0 && (
          <EmptyState title="No tours match this filter" />
        )}

        {!loading && !error && packages?.length > 0 && (
          <div className="grid-3">
            {packages.map((pkg) => (
              <div key={pkg._id || pkg.slug} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <PackageCard tourPackage={pkg} onBook={(selected) => setSelectedPackage(selected)} />
                {pkg.itinerary?.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPreviewPackage(pkg)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                      fontSize: 'var(--text-xs)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      paddingLeft: '0.25rem',
                    }}
                  >
                    View {pkg.itinerary.length}-day itinerary outline →
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </Container>

      <Modal
        isOpen={Boolean(previewPackage)}
        onClose={() => setPreviewPackage(null)}
        title={previewPackage ? `${previewPackage.title} — Day by Day` : 'Itinerary'}
      >
        {previewPackage && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {(previewPackage.itinerary || []).map((day) => (
              <div
                key={day.day}
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-surface-muted)',
                }}
              >
                <strong style={{ display: 'block', color: 'var(--color-primary)', fontSize: 'var(--text-sm)' }}>
                  Day {day.day}: {day.title}
                </strong>
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)' }}>
                  {day.summary}
                </span>
              </div>
            ))}
            <Button
              onClick={() => {
                const pkg = previewPackage;
                setPreviewPackage(null);
                setSelectedPackage(pkg);
              }}
            >
              Reserve This Tour
            </Button>
          </div>
        )}
      </Modal>

      <BookingModal
        tourPackage={selectedPackage}
        isOpen={Boolean(selectedPackage)}
        onClose={() => setSelectedPackage(null)}
      />
    </section>
  );
}
