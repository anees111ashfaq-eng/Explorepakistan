import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Search, Calendar, Users, MapPin, ShieldCheck } from 'lucide-react';
import { Container } from '../components/common/Container.jsx';
import { SectionHeader } from '../components/common/SectionHeader.jsx';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { ScenicArt } from '../components/common/ScenicArt.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { fetchDestinations } from '../services/destinationService.js';
import { fetchPackages } from '../services/packageService.js';
import { createBooking, lookupBookingByReference } from '../services/bookingService.js';
import { validateBookingForm, getTodayIsoDate } from '../utils/bookingValidation.js';
import './BookingPage.css';

export function BookingPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState('new'); // 'new' | 'lookup'

  const destState = useAsync(() => fetchDestinations(), []);
  const pkgState = useAsync(() => fetchPackages(), []);

  const [selectedDestSlug, setSelectedDestSlug] = useState(
    () => searchParams.get('destination') || ''
  );
  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    travelers: 2,
    preferredStartDate: '',
    specialRequests: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  // Reference lookup state
  const [refInput, setRefInput] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const destinations = destState.data || [];
  const packages = pkgState.data || [];

  useEffect(() => {
    if (!selectedDestSlug && destinations.length > 0) {
      setSelectedDestSlug(destinations[0].slug);
    }
  }, [destinations, selectedDestSlug]);

  const matchingPackages = useMemo(() => {
    const filtered = packages.filter((p) => p.destinationSlug === selectedDestSlug);
    return filtered.length > 0 ? filtered : packages;
  }, [packages, selectedDestSlug]);

  useEffect(() => {
    if (matchingPackages.length > 0) {
      const stillValid = matchingPackages.some(
        (p) => (p._id || p.slug) === selectedPkgId
      );
      if (!stillValid) {
        setSelectedPkgId(matchingPackages[0]._id || matchingPackages[0].slug);
      }
    }
  }, [matchingPackages, selectedPkgId]);

  const activeDest = destinations.find((d) => d.slug === selectedDestSlug);
  const activePkg =
    packages.find((p) => (p._id || p.slug) === selectedPkgId) || matchingPackages[0];

  const maxGroup = activePkg?.groupSizeMax || 12;
  const totalEstimate = (activePkg?.priceUsd || 0) * (Number(form.travelers) || 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateBookingForm(form, maxGroup);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || !activePkg) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const result = await createBooking({
        destinationSlug: selectedDestSlug,
        packageId: activePkg._id || activePkg.slug,
        ...form,
        travelers: Number(form.travelers),
      });
      setConfirmation(result);
    } catch (err) {
      setSubmitError(err.message || 'Booking submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!refInput.trim()) return;
    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const booking = await lookupBookingByReference(refInput);
      setLookupResult(booking);
    } catch (err) {
      setLookupError(err.message || 'Booking reference not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <section className="section section--muted">
      <Container>
        <SectionHeader
          eyebrow="Reservations & Concierge"
          title="Book Your Pakistan Journey"
          subtitle="Select your destination, tour package, dates, and group size to receive an instant booking reference."
        />

        <div className="booking-tabs">
          <button
            type="button"
            className={`ai-tab ${mode === 'new' ? 'ai-tab--active' : ''}`}
            onClick={() => setMode('new')}
          >
            New Booking Request
          </button>
          <button
            type="button"
            className={`ai-tab ${mode === 'lookup' ? 'ai-tab--active' : ''}`}
            onClick={() => setMode('lookup')}
          >
            <Search size={15} /> Check Booking Status
          </button>
        </div>

        {mode === 'lookup' ? (
          <div className="booking-lookup-card">
            <h3>Find Your Reservation</h3>
            <p>Enter the booking reference code shown on your confirmation (e.g., EP-A1B2C3).</p>
            <form className="booking-lookup-form" onSubmit={handleLookup}>
              <input
                type="text"
                className="form-control"
                placeholder="EP-XXXXXX"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                required
              />
              <Button type="submit" disabled={lookupLoading}>
                {lookupLoading ? 'Searching...' : 'Look Up Booking'}
              </Button>
            </form>

            {lookupError && <div className="alert alert--error">{lookupError}</div>}

            {lookupResult && (
              <div className="confirmation-card animate-fade-up">
                <div className="confirmation-card__head">
                  <div>
                    <span className="confirmation-card__ref">{lookupResult.bookingReference}</span>
                    <h4>{lookupResult.packageTitle}</h4>
                  </div>
                  <Badge tone={lookupResult.status === 'confirmed' ? 'primary' : 'accent'}>
                    {lookupResult.status.toUpperCase()}
                  </Badge>
                </div>
                <div className="confirmation-card__grid">
                  <div><span>Destination</span><strong>{lookupResult.destinationName}</strong></div>
                  <div><span>Traveler</span><strong>{lookupResult.fullName}</strong></div>
                  <div><span>Start Date</span><strong>{new Date(lookupResult.preferredStartDate).toLocaleDateString()}</strong></div>
                  <div><span>Guests</span><strong>{lookupResult.travelers}</strong></div>
                  <div><span>Total Price</span><strong>${lookupResult.totalPriceUsd}</strong></div>
                </div>
              </div>
            )}
          </div>
        ) : destState.loading || pkgState.loading ? (
          <LoadingSpinner label="Loading destinations and tour packages..." />
        ) : confirmation ? (
          <div className="confirmation-card confirmation-card--hero animate-fade-up">
            <div className="booking-success__icon">
              <CheckCircle2 size={36} />
            </div>
            <Badge tone="accent">Status: {confirmation.status.toUpperCase()}</Badge>
            <h3>Booking Confirmed &amp; Saved</h3>
            <p>
              Reference <strong>{confirmation.bookingReference}</strong> has been saved for{' '}
              <strong>{confirmation.fullName}</strong> ({confirmation.email}).
            </p>
            <div className="confirmation-card__grid">
              <div><span>Destination</span><strong>{confirmation.destinationName}</strong></div>
              <div><span>Package</span><strong>{confirmation.packageTitle}</strong></div>
              <div><span>Start Date</span><strong>{new Date(confirmation.preferredStartDate).toLocaleDateString()}</strong></div>
              <div><span>Travelers</span><strong>{confirmation.travelers}</strong></div>
              <div><span>Total Estimate</span><strong>${confirmation.totalPriceUsd}</strong></div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button onClick={() => setConfirmation(null)} variant="outline">
                Make Another Booking
              </Button>
              <Button to="/destinations" variant="primary">
                Explore More Destinations
              </Button>
            </div>
          </div>
        ) : (
          <div className="booking-page-grid">
            <form className="booking-page-form" onSubmit={handleSubmit} noValidate>
              <h3>1. Choose Destination &amp; Tour</h3>

              {submitError && <div className="alert alert--error">{submitError}</div>}

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="bp-dest">Destination</label>
                  <select
                    id="bp-dest"
                    className="form-control"
                    value={selectedDestSlug}
                    onChange={(e) => setSelectedDestSlug(e.target.value)}
                  >
                    {destinations.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name} ({d.region})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="bp-pkg">Tour Package</label>
                  <select
                    id="bp-pkg"
                    className="form-control"
                    value={selectedPkgId}
                    onChange={(e) => setSelectedPkgId(e.target.value)}
                  >
                    {matchingPackages.map((p) => (
                      <option key={p._id || p.slug} value={p._id || p.slug}>
                        {p.title} ({p.durationDays}d · ${p.priceUsd})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <h3>2. Travel Dates &amp; Group Size</h3>
              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="bp-date">Preferred Start Date</label>
                  <input
                    id="bp-date"
                    type="date"
                    min={getTodayIsoDate()}
                    className="form-control"
                    value={form.preferredStartDate}
                    onChange={(e) => setForm({ ...form, preferredStartDate: e.target.value })}
                  />
                  {fieldErrors.preferredStartDate && (
                    <small className="field-error">{fieldErrors.preferredStartDate}</small>
                  )}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="bp-travelers">
                    Number of Travelers (Max {maxGroup})
                  </label>
                  <input
                    id="bp-travelers"
                    type="number"
                    min={1}
                    max={maxGroup}
                    className="form-control"
                    value={form.travelers}
                    onChange={(e) => setForm({ ...form, travelers: e.target.value })}
                  />
                  {fieldErrors.travelers && (
                    <small className="field-error">{fieldErrors.travelers}</small>
                  )}
                </div>
              </div>

              <h3>3. Lead Traveler Details</h3>
              <div className="form-field">
                <label className="form-label" htmlFor="bp-name">Full Name</label>
                <input
                  id="bp-name"
                  className="form-control"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Hamza Raza"
                />
                {fieldErrors.fullName && <small className="field-error">{fieldErrors.fullName}</small>}
              </div>

              <div className="grid-2">
                <div className="form-field">
                  <label className="form-label" htmlFor="bp-email">Email Address</label>
                  <input
                    id="bp-email"
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="hamza@example.com"
                  />
                  {fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="bp-phone">Phone / WhatsApp</label>
                  <input
                    id="bp-phone"
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+92 300 1234567"
                  />
                  {fieldErrors.phone && <small className="field-error">{fieldErrors.phone}</small>}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="bp-requests">Special Requests (Optional)</label>
                <textarea
                  id="bp-requests"
                  rows={3}
                  className="form-control"
                  value={form.specialRequests}
                  onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
                  placeholder="Room upgrades, dietary notes, airport pickup..."
                />
              </div>

              <Button type="submit" size="lg" disabled={submitting}>
                {submitting ? 'Submitting Booking...' : 'Submit Booking Request'}
              </Button>
            </form>

            <aside className="booking-summary-card">
              {activeDest && (
                <div className="booking-summary-card__media">
                  <ScenicArt theme={activeDest.visualTheme} alt={activeDest.name} height={190} />
                </div>
              )}
              <div className="booking-summary-card__body">
                <Badge tone="primary">{activePkg?.difficulty || 'Curated'}</Badge>
                <h4>{activePkg?.title || 'Select a Tour'}</h4>
                <ul className="booking-summary-list">
                  <li>
                    <MapPin size={15} />
                    <span>{activeDest?.name} ({activeDest?.region})</span>
                  </li>
                  <li>
                    <Calendar size={15} />
                    <span>{activePkg?.durationDays || 5} Days · Departs {activePkg?.departureCity || 'Islamabad'}</span>
                  </li>
                  <li>
                    <Users size={15} />
                    <span>{form.travelers || 1} Traveler(s) · ${activePkg?.priceUsd || 0}/person</span>
                  </li>
                  <li>
                    <ShieldCheck size={15} />
                    <span>Local guides &amp; boutique stays included</span>
                  </li>
                </ul>

                <div className="booking-summary-total">
                  <span>Estimated Total</span>
                  <strong>${totalEstimate}</strong>
                </div>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </section>
  );
}
