import { useState } from 'react';
import { Trash2, Star } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';
import { adminDeleteReview } from '../../services/adminService.js';

export function AdminReviewsTab({ reviews, destinations, onRefresh, isAdmin }) {
  const [destFilter, setDestFilter] = useState('All');
  const [actionError, setActionError] = useState('');

  const filtered =
    destFilter === 'All'
      ? reviews
      : reviews.filter((r) => r.destinationSlug === destFilter);

  const handleDelete = async (review) => {
    if (!window.confirm(`Remove review by "${review.authorName}"?`)) return;
    setActionError('');
    try {
      await adminDeleteReview(review._id);
      await onRefresh();
    } catch (err) {
      setActionError(err.message || 'Could not remove review.');
    }
  };

  return (
    <div className="admin-tab-content">
      {actionError && <div className="alert alert--error">{actionError}</div>}
      <div className="admin-section-bar">
        <h3>Customer Reviews ({filtered.length})</h3>
        <select
          className="form-control"
          style={{ maxWidth: '250px' }}
          value={destFilter}
          onChange={(e) => setDestFilter(e.target.value)}
        >
          <option value="All">All Destinations</option>
          {destinations.map((d) => (
            <option key={d.slug} value={d.slug}>{d.name}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-panel">
          <p className="admin-muted">No customer reviews match the selected filter.</p>
        </div>
      ) : (
        <div className="admin-crud-list">
          {filtered.map((r) => (
            <article key={r._id} className="admin-crud-row">
              <div>
                <div className="admin-crud-row__badges">
                  <Badge tone="primary">{r.destinationSlug}</Badge>
                  <Badge tone="accent">
                    <Star size={12} fill="currentColor" /> {r.rating}.0
                  </Badge>
                  <Badge tone="neutral">{r.visitedMonth}</Badge>
                </div>
                <h4>{r.title}</h4>
                <p className="admin-muted">
                  <strong>{r.authorName}</strong> ({r.country}) — {r.comment}
                </p>
              </div>
              {isAdmin && (
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="admin-icon-btn admin-icon-btn--danger"
                    onClick={() => handleDelete(r)}
                  >
                    <Trash2 size={15} /> Remove
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
