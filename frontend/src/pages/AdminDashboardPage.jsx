import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Compass,
  Building2,
  CalendarCheck,
  MessageSquareHeart,
  LogOut,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { LoadingSpinner } from '../components/common/LoadingSpinner.jsx';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab.jsx';
import { AdminDestinationsTab } from '../components/admin/AdminDestinationsTab.jsx';
import { AdminPackagesTab } from '../components/admin/AdminPackagesTab.jsx';
import { AdminHotelsTab } from '../components/admin/AdminHotelsTab.jsx';
import { AdminBookingsTab } from '../components/admin/AdminBookingsTab.jsx';
import { AdminReviewsTab } from '../components/admin/AdminReviewsTab.jsx';
import {
  getStoredAdminSession,
  clearAdminSession,
  fetchCurrentAdmin,
  fetchAdminAnalytics,
  adminGetDestinations,
  adminGetPackages,
  adminGetHotels,
  adminGetBookings,
  adminGetReviews,
} from '../services/adminService.js';
import './AdminDashboardPage.css';

const TABS = [
  { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
  { id: 'destinations', label: 'Destinations', icon: MapPin },
  { id: 'packages', label: 'Tour Packages', icon: Compass },
  { id: 'hotels', label: 'Hotels', icon: Building2 },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
  { id: 'reviews', label: 'Customer Reviews', icon: MessageSquareHeart },
];

export function AdminDashboardPage({ defaultTab = 'overview' }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || defaultTab;

  const [activeTab, setActiveTab] = useState(initialTab);
  const [user, setUser] = useState(() => getStoredAdminSession().user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [analytics, setAnalytics] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [packages, setPackages] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const handleSignOut = useCallback(() => {
    clearAdminSession();
    navigate('/admin/login', { replace: true });
  }, [navigate]);

  const loadAllDashboardData = useCallback(async () => {
    const { token } = getStoredAdminSession();
    if (!token) {
      navigate('/admin/login', { replace: true });
      return;
    }

    setLoading(true);
    setError('');
    try {
      const profile = await fetchCurrentAdmin();
      setUser(profile);

      const [analyticsRes, destRes, pkgRes, hotelRes, bookingRes, revRes] = await Promise.all([
        fetchAdminAnalytics(),
        adminGetDestinations(),
        adminGetPackages(),
        adminGetHotels(),
        adminGetBookings(),
        adminGetReviews(),
      ]);

      setAnalytics(analyticsRes);
      setDestinations(destRes || []);
      setPackages(pkgRes || []);
      setHotels(hotelRes || []);
      setBookings(bookingRes?.bookings || []);
      setReviews(revRes || []);
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        handleSignOut();
        return;
      }
      setError(err.message || 'Failed to load dashboard data from MongoDB.');
    } finally {
      setLoading(false);
    }
  }, [navigate, handleSignOut]);

  useEffect(() => {
    loadAllDashboardData();
  }, [loadAllDashboardData]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <span>Explore Pakistan</span>
          <small>Admin Control Center</small>
        </div>

        <nav className="admin-sidebar__nav" aria-label="Admin sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`admin-nav-btn ${activeTab === tab.id ? 'admin-nav-btn--active' : ''}`}
                onClick={() => switchTab(tab.id)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-user-pill">
            <strong>{user?.name || 'Administrator'}</strong>
            <span>{user?.email}</span>
            <Badge tone="accent">{(user?.role || 'admin').toUpperCase()}</Badge>
          </div>
          <Link to="/" className="admin-footer-link">
            <ExternalLink size={15} /> View Public Site
          </Link>
          <button type="button" className="admin-footer-link admin-logout" onClick={handleSignOut}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{TABS.find((t) => t.id === activeTab)?.label}</h1>
            <span>Connected to MongoDB · Role-Based Access Active</span>
          </div>
          <Button variant="outline" size="sm" onClick={loadAllDashboardData} disabled={loading}>
            <RefreshCw size={15} /> Refresh Data
          </Button>
        </header>

        {error && <div className="alert alert--error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

        {loading && !analytics ? (
          <LoadingSpinner label="Loading Explore Pakistan admin workspace..." />
        ) : (
          <>
            {activeTab === 'overview' && <AdminOverviewTab analytics={analytics} />}
            {activeTab === 'destinations' && (
              <AdminDestinationsTab
                destinations={destinations}
                onRefresh={loadAllDashboardData}
                isAdmin={isAdmin}
              />
            )}
            {activeTab === 'packages' && (
              <AdminPackagesTab
                packages={packages}
                destinations={destinations}
                onRefresh={loadAllDashboardData}
                isAdmin={isAdmin}
              />
            )}
            {activeTab === 'hotels' && (
              <AdminHotelsTab
                hotels={hotels}
                onRefresh={loadAllDashboardData}
                isAdmin={isAdmin}
              />
            )}
            {activeTab === 'bookings' && (
              <AdminBookingsTab
                bookings={bookings}
                onRefresh={loadAllDashboardData}
                isAdmin={isAdmin}
              />
            )}
            {activeTab === 'reviews' && (
              <AdminReviewsTab
                reviews={reviews}
                destinations={destinations}
                onRefresh={loadAllDashboardData}
                isAdmin={isAdmin}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
