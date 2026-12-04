import { useState } from 'react';
import { Star } from 'lucide-react';
import { submitReview } from '../../services/reviewService.js';
import { Button } from '../common/Button.jsx';
import './DestinationReviews.css';

const INITIAL_FORM = {
  authorName: '',
  country: '',
  rating: 5,
  title: '',
  comment: '',
  visitedMonth: 'Summer 2026',
};

export function DestinationReviews({ destinationSlug, reviews, onReviewAdded }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const created = await submitReview({
        ...form,
        destinationSlug,
      });
      setForm(INITIAL_FORM);
      setSuccess('Thank you! Your travel story has been published.');
      if (onReviewAdded) onReviewAdded(created);
    } catch (err) {
      setError(err.message || 'Could not publish review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="dest-reviews">
      <div className="dest-reviews__list">
        <h3 className="dest-reviews__heading">Traveler Stories ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <p className="dest-reviews__empty">No reviews yet. Be the first traveler to share your experience!</p>
        ) : (
          <div className="dest-reviews__cards">
            {reviews.map((review) => (
              <article key={review._id || `${review.destinationSlug}-${review.authorName}`} className="review-card">
                <div className="review-card__top">
                  <div>
                    <strong>{review.authorName}</strong>
                    <span className="review-card__meta">
                      {review.country} · {review.visitedMonth}
                    </span>
                  </div>
                  <span className="review-card__stars" aria-label={`${review.rating} out of 5 stars`}>
                    <Star size={14} fill="currentColor" /> {review.rating}.0
                  </span>
                </div>
                <h4 className="review-card__title">{review.title}</h4>
                <p className="review-card__comment">{review.comment}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      <form className="dest-reviews__form" onSubmit={handleSubmit}>
        <h3 className="dest-reviews__heading">Share Your Experience</h3>

        {error && <div className="alert alert--error">{error}</div>}
        {success && <div className="alert alert--success">{success}</div>}

        <div className="grid-2">
          <div className="form-field">
            <label className="form-label" htmlFor="rev-author">Your Name</label>
            <input
              id="rev-author"
              className="form-control"
              required
              value={form.authorName}
              onChange={(e) => setForm({ ...form, authorName: e.target.value })}
              placeholder="e.g. Ayesha Khan"
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="rev-country">Country</label>
            <input
              id="rev-country"
              className="form-control"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              placeholder="e.g. Pakistan"
            />
          </div>
        </div>

        <div className="grid-2">
          <div className="form-field">
            <label className="form-label" htmlFor="rev-rating">Rating</label>
            <select
              id="rev-rating"
              className="form-control"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Star' : 'Stars'}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="rev-month">Visited</label>
            <input
              id="rev-month"
              className="form-control"
              value={form.visitedMonth}
              onChange={(e) => setForm({ ...form, visitedMonth: e.target.value })}
            />
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rev-title">Headline</label>
          <input
            id="rev-title"
            className="form-control"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Memorable mountain sunrise..."
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="rev-comment">Your Review</label>
          <textarea
            id="rev-comment"
            className="form-control"
            rows={4}
            required
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
            placeholder="Tell fellow travelers what stood out most..."
          />
        </div>

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Publishing...' : 'Publish Review'}
        </Button>
      </form>
    </section>
  );
}
