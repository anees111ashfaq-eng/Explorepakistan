import { useState } from 'react';
import { Check, Clock, XCircle, Trash2, Search } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';
import {
  adminUpdateBookingStatus,
  adminDeleteBooking,
} from '../../services/adminService.js';

export function AdminBookingsTab({ bookings, onRefresh, isAdmin }) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState('');

  const filtered = bookings.filter((b) => {
    if (statusFilter !== 'All' && b.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        b.bookingReference.toLowerCase().includes(q) ||
        b.fullName.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.destinationName.toLowerCase().includes(q) ||
        b.packageTitle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleStatus = async (id, nextStatus) => {
    setActionError('');
    try {
      await adminUpdateBookingStatus(id, nextStatus);
      await onRefresh();
    } catch (err) {
      setActionError(err.message || 'Could not update booking status.');
    }
  };

  const handleDelete = async (b) => {
    if (!window.confirm(`Delete booking ${b.bookingReference}?`)) return;
    setActionError('');
    try {
      await adminDeleteBooking(b._id);
      await onRefresh();
    } catch (err) {
      setActionError(err.message || 'Could not delete booking.');
    }
  };

  return (
    <div className="admin-tab-content">
      {actionError && <div className="alert alert--error">{actionError}</div>}
      <div className="admin-section-bar">
        <h3>Bookings ({filtered.length})</h3>
        <div className="admin-filter-group">
          <div className="dest-filters__search">
            <Search size={16} className="dest-filters__search-icon" />
            <input
              type="search"
              className="form-control dest-filters__search-input"
              placeholder="Search reference, traveler, destination..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-control"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="admin-panel">
          <p className="admin-muted">No bookings found.</p>
        </div>
      ) : (
        <div className="admin-crud-list">
          {filtered.map((b) => (
            <article key={b._id} className="admin-crud-row">
              <div>
                <div className="admin-crud-row__badges">
                  <Badge tone="accent">{b.bookingReference}</Badge>
                  <Badge tone={b.status === 'confirmed' ? 'primary' : 'neutral'}>
                    {b.status.toUpperCase()}
                  </Badge>
                  <Badge tone="neutral">${b.totalPriceUsd}</Badge>
                </div>
                <h4>{b.packageTitle}</h4>
                <p className="admin-muted">
                  {b.fullName} ({b.email} · {b.phone}) — {b.destinationName} ·{' '}
                  {new Date(b.preferredStartDate).toLocaleDateString()} · {b.travelers} guests
                </p>
                {b.specialRequests && (
                  <p className="admin-muted">Note: {b.specialRequests}</p>
                )}
              </div>

              <div className="admin-row-actions">
                {b.status !== 'confirmed' && (
                  <button
                    type="button"
                    className="admin-icon-btn admin-icon-btn--success"
                    onClick={() => handleStatus(b._id, 'confirmed')}
                  >
                    <Check size={15} /> Confirm
                  </button>
                )}
                {b.status !== 'pending' && (
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => handleStatus(b._id, 'pending')}
                  >
                    <Clock size={15} /> Pending
                  </button>
                )}
                {b.status !== 'cancelled' && (
                  <button
                    type="button"
                    className="admin-icon-btn"
                    onClick={() => handleStatus(b._id, 'cancelled')}
                  >
                    <XCircle size={15} /> Cancel
                  </button>
                )}
                {isAdmin && (
                  <button
                    type="button"
                    className="admin-icon-btn admin-icon-btn--danger"
                    onClick={() => handleDelete(b)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
