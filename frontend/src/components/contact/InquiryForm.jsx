import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { REGION_FILTER_OPTIONS } from '../../data/travelMeta.js';
import { submitInquiry } from '../../services/inquiryService.js';
import { Button } from '../common/Button.jsx';
import './InquiryForm.css';

const SELECTABLE_REGIONS = REGION_FILTER_OPTIONS.filter((r) => r !== 'All');

const INITIAL_STATE = {
  fullName: '',
  email: '',
  preferredRegions: ['Gilgit-Baltistan'],
  travelMonth: 'June 2027',
  durationDays: 7,
  travelersCount: 2,
  message: '',
};

export function InquiryForm() {
  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const toggleRegion = (region) => {
    setForm((prev) => {
      const exists = prev.preferredRegions.includes(region);
      return {
        ...prev,
        preferredRegions: exists
          ? prev.preferredRegions.filter((r) => r !== region)
          : [...prev.preferredRegions, region],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      const result = await submitInquiry(form);
      setSuccessMsg(result.message);
      setForm(INITIAL_STATE);
    } catch (err) {
      setError(err.message || 'Could not submit inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="inquiry-form" onSubmit={handleSubmit}>
      {error && <div className="alert alert--error">{error}</div>}
      {successMsg && (
        <div className="alert alert--success inquiry-form__success">
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid-2">
        <div className="form-field">
          <label className="form-label" htmlFor="inq-name">Full Name</label>
          <input
            id="inq-name"
            className="form-control"
            required
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Zara Mahmood"
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="inq-email">Email Address</label>
          <input
            id="inq-email"
            type="email"
            className="form-control"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="zara@example.com"
          />
        </div>
      </div>

      <div className="form-field">
        <span className="form-label">Regions You Want to Explore</span>
        <div className="inquiry-form__chips">
          {SELECTABLE_REGIONS.map((region) => {
            const active = form.preferredRegions.includes(region);
            return (
              <button
                key={region}
                type="button"
                className={`region-chip ${active ? 'region-chip--active' : ''}`}
                onClick={() => toggleRegion(region)}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid-3">
        <div className="form-field">
          <label className="form-label" htmlFor="inq-month">Target Month</label>
          <input
            id="inq-month"
            className="form-control"
            value={form.travelMonth}
            onChange={(e) => setForm({ ...form, travelMonth: e.target.value })}
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="inq-days">Duration (Days)</label>
          <input
            id="inq-days"
            type="number"
            min={2}
            max={45}
            className="form-control"
            value={form.durationDays}
            onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })}
          />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="inq-guests">Travelers</label>
          <input
            id="inq-guests"
            type="number"
            min={1}
            max={30}
            className="form-control"
            value={form.travelersCount}
            onChange={(e) => setForm({ ...form, travelersCount: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="inq-msg">Trip Goals & Preferences</label>
        <textarea
          id="inq-msg"
          rows={5}
          className="form-control"
          required
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Tell us about your pace, hotel comfort level, trekking interest, or must-see stops..."
        />
      </div>

      <div>
        <Button type="submit" size="lg" disabled={submitting}>
          {submitting ? 'Sending Inquiry...' : 'Request Custom Itinerary'}
        </Button>
      </div>
    </form>
  );
}
