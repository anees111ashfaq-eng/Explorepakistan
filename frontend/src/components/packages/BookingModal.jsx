import { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Modal } from '../common/Modal.jsx';
import { Button } from '../common/Button.jsx';
import { createBooking } from '../../services/bookingService.js';
import { validateBookingForm, getTodayIsoDate } from '../../utils/bookingValidation.js';
import './BookingModal.css';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  travelers: 2,
  preferredStartDate: '',
  specialRequests: '',
};

export function BookingModal({ tourPackage, isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setForm(INITIAL_FORM);
      setFieldErrors({});
      setError('');
      setConfirmedBooking(null);
    }
  }, [isOpen, tourPackage?._id, tourPackage?.slug]);

  if (!tourPackage) return null;

  const estimatedTotal = tourPackage.priceUsd * (Number(form.travelers) || 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateBookingForm(form, tourPackage.groupSizeMax);
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setError('');

    try {
      const booking = await createBooking({
        destinationSlug: tourPackage.destinationSlug,
        packageId: tourPackage._id || tourPackage.slug,
        ...form,
        travelers: Number(form.travelers),
      });
      setConfirmedBooking(booking);
    } catch (err) {
      setError(err.message || 'Booking could not be completed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={tourPackage.title}>
      {confirmedBooking ? (
        <div className="booking-success">
          <div className="booking-success__icon">
            <CheckCircle2 size={34} />
          </div>
          <h4>Booking Request Received!</h4>
          <p>
            Your reference is <strong>{confirmedBooking.bookingReference}</strong> (Status:{' '}
            <strong>{confirmedBooking.status}</strong>). Confirmation sent to{' '}
            <strong>{confirmedBooking.email}</strong>.
          </p>
          <div className="booking-success__summary">
            <div>
              <span>Travelers</span>
              <strong>{confirmedBooking.travelers}</strong>
            </div>
            <div>
              <span>Total Estimate</span>
              <strong>${confirmedBooking.totalPriceUsd}</strong>
            </div>
          </div>
          <Button onClick={onClose} variant="primary">
            Done
          </Button>
        </div>
      ) : (
        <form className="booking-form" onSubmit={handleSubmit} noValidate>
          <div className="booking-form__banner">
            <span>
              {tourPackage.durationDays} Days · {tourPackage.region}
            </span>
            <strong>${tourPackage.priceUsd} / traveler</strong>
          </div>

          {error && <div className="alert alert--error">{error}</div>}

          <div className="form-field">
            <label className="form-label" htmlFor="bk-name">Full Name</label>
            <input
              id="bk-name"
              className="form-control"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Sanaullah Ahmed"
            />
            {fieldErrors.fullName && <small className="field-error">{fieldErrors.fullName}</small>}
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="bk-email">Email</label>
              <input
                id="bk-email"
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
              {fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="bk-phone">Phone / WhatsApp</label>
              <input
                id="bk-phone"
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+92 300 0000000"
              />
              {fieldErrors.phone && <small className="field-error">{fieldErrors.phone}</small>}
            </div>
          </div>

          <div className="grid-2">
            <div className="form-field">
              <label className="form-label" htmlFor="bk-travelers">
                Travelers (Max {tourPackage.groupSizeMax})
              </label>
              <input
                id="bk-travelers"
                type="number"
                min={1}
                max={tourPackage.groupSizeMax}
                className="form-control"
                value={form.travelers}
                onChange={(e) => setForm({ ...form, travelers: e.target.value })}
              />
              {fieldErrors.travelers && <small className="field-error">{fieldErrors.travelers}</small>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="bk-date">Preferred Start Date</label>
              <input
                id="bk-date"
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
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="bk-notes">Special Requests (Optional)</label>
            <textarea
              id="bk-notes"
              rows={3}
              className="form-control"
              value={form.specialRequests}
              onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
              placeholder="Dietary preferences, private vehicle upgrade, airport pickup..."
            />
          </div>

          <div className="booking-form__footer">
            <div>
              <span className="booking-form__total-label">Estimated Total</span>
              <strong className="booking-form__total-value">${estimatedTotal}</strong>
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Booking Request'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
