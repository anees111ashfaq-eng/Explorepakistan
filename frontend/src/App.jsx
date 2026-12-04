import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout.jsx';
import { LoadingSpinner } from './components/common/LoadingSpinner.jsx';
import { HomePage } from './pages/HomePage.jsx';

const DestinationsPage = lazy(() =>
  import('./pages/DestinationsPage.jsx').then((m) => ({ default: m.DestinationsPage }))
);
const DestinationDetailPage = lazy(() =>
  import('./pages/DestinationDetailPage.jsx').then((m) => ({ default: m.DestinationDetailPage }))
);
const HotelsPage = lazy(() =>
  import('./pages/HotelsPage.jsx').then((m) => ({ default: m.HotelsPage }))
);
const ToursPage = lazy(() =>
  import('./pages/ToursPage.jsx').then((m) => ({ default: m.ToursPage }))
);
const BookingPage = lazy(() =>
  import('./pages/BookingPage.jsx').then((m) => ({ default: m.BookingPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage.jsx').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage.jsx').then((m) => ({ default: m.ContactPage }))
);
const AiAssistantPage = lazy(() =>
  import('./pages/AiAssistantPage.jsx').then((m) => ({ default: m.AiAssistantPage }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/AdminLoginPage.jsx').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage.jsx').then((m) => ({ default: m.AdminDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.jsx').then((m) => ({ default: m.NotFoundPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <MainLayout>
        <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/destinations" element={<DestinationsPage />} />
            <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
            <Route path="/hotels" element={<HotelsPage />} />
            <Route path="/tours" element={<ToursPage />} />
            <Route path="/packages" element={<ToursPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/bookings" element={<AdminDashboardPage defaultTab="bookings" />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/plan-trip" element={<ContactPage />} />
            <Route path="/ai-assistant" element={<AiAssistantPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </MainLayout>
    </BrowserRouter>
  );
}

export default App;
