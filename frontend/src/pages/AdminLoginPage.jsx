import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowLeft } from 'lucide-react';
import { Container } from '../components/common/Container.jsx';
import { Button } from '../components/common/Button.jsx';
import { loginAdmin } from '../services/adminService.js';
import './AdminLoginPage.css';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Please enter both your admin email and password.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      await loginAdmin(form);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed. Verify your credentials and MongoDB connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section section--muted admin-login-section">
      <Container narrow>
        <div className="admin-login-card animate-fade-up">
          <div className="admin-login-card__icon">
            <ShieldCheck size={30} />
          </div>
          <h1>Explore Pakistan Admin</h1>
          <p className="admin-login-card__sub">
            Sign in with your administrator credentials to manage destinations, tours, hotels,
            bookings, and traveler reviews.
          </p>

          {error && <div className="alert alert--error" style={{ width: '100%' }}>{error}</div>}

          <form className="admin-login-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label className="form-label" htmlFor="admin-email">Administrator Email</label>
              <input
                id="admin-email"
                type="email"
                className="form-control"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="admin@explorepakistan.travel"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                className="form-control"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••••••"
              />
            </div>

            <Button type="submit" size="lg" disabled={submitting} style={{ width: '100%' }}>
              <Lock size={16} /> {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
            </Button>
          </form>

          <Link to="/" className="admin-login-card__back">
            <ArrowLeft size={15} /> Back to Explore Pakistan
          </Link>
        </div>
      </Container>
    </section>
  );
}
