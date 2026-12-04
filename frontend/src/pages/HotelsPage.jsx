import { useState } from 'react';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { Button } from '../components/common/Button.jsx';
import { HotelCard } from '../components/hotels/HotelCard.jsx';
import { REGION_FILTER_OPTIONS } from '../data/travelMeta.js';
import { useAsync } from '../hooks/useAsync.js';
import { fetchHotels } from '../services/hotelService.js';
import { submitInquiry } from '../services/inquiryService.js';

const TIER_OPTIONS = ['All', 'Ultra-Luxury', 'Boutique Heritage', 'Alpine Resort'];

export function HotelsPage() {
  const [region, setRegion] = useState('All');
  const [tier, setTier] = useState('All');
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [stayForm, setStayForm] = useState({ fullName: '', email: '', travelMonth: 'July 2027', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: hotels, loading, error } = useAsync(
    () => fetchHotels({ region, tier }),
    [region, tier]
  );

  const openStayModal = (hotel) => {
    setSelectedHotel(hotel);
    setStatusMsg('');
    setErrorMsg('');
    setStayForm({
      fullName: '',
      email: '',
      travelMonth: 'July 2027',
      message: `I would like availability and private suite rates for ${hotel.name}.`,
    });
  };

  const handleStayRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await submitInquiry({
        ...stayForm,
        preferredRegions: selectedHotel ? [selectedHotel.region] : [],
      });
      setStatusMsg(res.message);
    } catch (err) {
      setErrorMsg(err.message || 'Could not submit stay request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section">
      <Container>
        <SectionHeader
          eyebrow="Boutique Stays & Palaces"
          title="Luxury Hotels & Mountain Sanctuaries"
          subtitle="From cantilevered glass suites above Attabad Lake to restored 17th-century Balti royal palaces."
          action={
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <select
                className="form-control"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                aria-label="Filter hotels by region"
              >
                {REGION_FILTER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'All Regions' : opt}
                  </option>
                ))}
              </select>
              <select
                className="form-control"
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                aria-label="Filter hotels by tier"
              >
                {TIER_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt === 'All' ? 'All Stay Tiers' : opt}
                  </option>
                ))}
              </select>
            </div>
          }
        />

        {loading && <LoadingSpinner label="Curating luxury stays..." />}
        {error && <div className="alert alert--error">{error}</div>}

        {!loading && !error && hotels?.length === 0 && (
          <EmptyState
            title="No hotels match this filter"
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setRegion('All');
                  setTier('All');
                }}
              >
                Reset Filters
              </Button>
            }
          />
        )}

        {!loading && !error && hotels?.length > 0 && (
          <div className="grid-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel._id || hotel.slug} hotel={hotel} onInquire={openStayModal} />
            ))}
          </div>
        )}
      </Container>

      <Modal
        isOpen={Boolean(selectedHotel)}
        onClose={() => setSelectedHotel(null)}
        title={selectedHotel ? `Request Stay — ${selectedHotel.name}` : 'Request Stay'}
      >
        {statusMsg ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="alert alert--success">{statusMsg}</div>
            <Button onClick={() => setSelectedHotel(null)}>Close</Button>
          </div>
        ) : (
          <form onSubmit={handleStayRequest} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {errorMsg && <div className="alert alert--error">{errorMsg}</div>}
            <div className="form-field">
              <label className="form-label" htmlFor="stay-name">Full Name</label>
              <input
                id="stay-name"
                className="form-control"
                required
                value={stayForm.fullName}
                onChange={(e) => setStayForm({ ...stayForm, fullName: e.target.value })}
              />
            </div>
            <div className="grid-2">
              <div className="form-field">
                <label className="form-label" htmlFor="stay-email">Email</label>
                <input
                  id="stay-email"
                  type="email"
                  className="form-control"
                  required
                  value={stayForm.email}
                  onChange={(e) => setStayForm({ ...stayForm, email: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="stay-month">Target Dates / Month</label>
                <input
                  id="stay-month"
                  className="form-control"
                  value={stayForm.travelMonth}
                  onChange={(e) => setStayForm({ ...stayForm, travelMonth: e.target.value })}
                />
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="stay-notes">Suite & Travel Notes</label>
              <textarea
                id="stay-notes"
                rows={3}
                className="form-control"
                required
                value={stayForm.message}
                onChange={(e) => setStayForm({ ...stayForm, message: e.target.value })}
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Sending Request...' : 'Send Stay Inquiry'}
            </Button>
          </form>
        )}
      </Modal>
    </section>
  );
}
