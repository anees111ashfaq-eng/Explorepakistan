import { MapPin, Compass, Building2, CalendarCheck, Star, DollarSign } from 'lucide-react';
import { Badge } from '../common/Badge.jsx';

export function AdminOverviewTab({ analytics }) {
  if (!analytics) return null;

  const {
    counts,
    revenue,
    averageReviewRating,
    bookingsByStatus,
    revenueByDestination,
    destinationsByRegion,
    recentBookings,
    recentReviews,
  } = analytics;

  const maxDestRevenue = Math.max(...(revenueByDestination || []).map((d) => d.revenueUsd), 1);

  return (
    <div className="admin-tab-content">
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__icon"><DollarSign size={20} /></div>
          <div>
            <span>Active Booking Value</span>
            <strong>${revenue.activeValueUsd.toLocaleString()}</strong>
            <small>Confirmed: ${revenue.confirmedRevenueUsd.toLocaleString()}</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__icon"><CalendarCheck size={20} /></div>
          <div>
            <span>Total Bookings</span>
            <strong>{counts.bookings}</strong>
            <small>{bookingsByStatus.pending} pending · {bookingsByStatus.confirmed} confirmed</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__icon"><MapPin size={20} /></div>
          <div>
            <span>Destinations</span>
            <strong>{counts.destinations}</strong>
            <small>{counts.packages} tour packages</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__icon"><Building2 size={20} /></div>
          <div>
            <span>Partner Hotels</span>
            <strong>{counts.hotels}</strong>
            <small>{counts.inquiries} trip inquiries</small>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__icon"><Star size={20} /></div>
          <div>
            <span>Avg Traveler Rating</span>
            <strong>{averageReviewRating || '—'} / 5</strong>
            <small>{counts.reviews} total reviews</small>
          </div>
        </div>
      </div>

      <div className="admin-analytics-grid">
        <section className="admin-panel">
          <h3><Compass size={18} /> Revenue by Destination</h3>
          {revenueByDestination.length === 0 ? (
            <p className="admin-muted">No active bookings recorded yet.</p>
          ) : (
            <div className="admin-bar-list">
              {revenueByDestination.map((row) => (
                <div key={row.destination} className="admin-bar-item">
                  <div className="admin-bar-item__label">
                    <span>{row.destination}</span>
                    <strong>${row.revenueUsd.toLocaleString()} ({row.bookings})</strong>
                  </div>
                  <div className="admin-bar-track">
                    <div
                      className="admin-bar-fill"
                      style={{ width: `${Math.round((row.revenueUsd / maxDestRevenue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <h3>Destinations by Region</h3>
          <div className="admin-region-stats">
            {destinationsByRegion.map((item) => (
              <div key={item.region} className="admin-region-row">
                <span>{item.region}</span>
                <Badge tone="primary">{item.count}</Badge>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="admin-analytics-grid">
        <section className="admin-panel">
          <h3>Recent Bookings</h3>
          {recentBookings.length === 0 ? (
            <p className="admin-muted">No recent bookings yet.</p>
          ) : (
            <div className="admin-mini-list">
              {recentBookings.map((b) => (
                <div key={b._id} className="admin-mini-item">
                  <div>
                    <strong>{b.fullName}</strong>
                    <span>{b.packageTitle} · ${b.totalPriceUsd}</span>
                  </div>
                  <Badge tone={b.status === 'confirmed' ? 'primary' : 'accent'}>{b.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <h3>Latest Customer Reviews</h3>
          {recentReviews.length === 0 ? (
            <p className="admin-muted">No reviews yet.</p>
          ) : (
            <div className="admin-mini-list">
              {recentReviews.map((r) => (
                <div key={r._id} className="admin-mini-item">
                  <div>
                    <strong>{r.authorName} ({r.destinationSlug})</strong>
                    <span>{r.title}</span>
                  </div>
                  <Badge tone="accent">{r.rating}.0 ★</Badge>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
