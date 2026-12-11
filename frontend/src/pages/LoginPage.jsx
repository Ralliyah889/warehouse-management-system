import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Warehouse,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleFillDemo = () => {
    setEmail('admin@wms.com');
    setPassword('Admin@123');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast('Welcome back to ApexWMS!', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to sign in. Please verify credentials.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-hero">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-logo">
              <Warehouse size={20} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18 }}>ApexWMS</div>
              <div style={{ fontSize: 12, color: '#a5b4fc' }}>Enterprise Inventory Platform</div>
            </div>
          </div>

          <div className="login-hero-content">
            <h1>Precision warehouse control, from receiving to dispatch.</h1>
            <p>
              Real-time SKU tracking, Rupee (₹) valuation analytics, automated low-stock alerts,
              and complete stock movement audit trails built for modern fulfillment centers.
            </p>

            <div className="hero-metrics">
              <div className="hero-metric-card">
                <div className="hero-metric-value">99.94%</div>
                <div className="hero-metric-label">Inventory Accuracy</div>
              </div>
              <div className="hero-metric-card">
                <div className="hero-metric-value">₹ INR Live</div>
                <div className="hero-metric-label">Real-Time Valuation &amp; Alerts</div>
              </div>
            </div>

            <div style={{ marginTop: 28, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                'Instant SKU search, category filters & stock adjustments',
                'Automated low-stock & zero-stock replenishment triggers',
                'Exportable CSV inventory reports & audit movement history',
              ].map((feature) => (
                <div
                  key={feature}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, color: '#e2e8f0' }}
                >
                  <CheckCircle2 size={16} color="#818cf8" style={{ flexShrink: 0 }} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: '#94a3b8' }}>
          B.Tech Computer Science — Software Testing &amp; Automation Project
        </div>
      </section>

      <section className="login-form-pane">
        <div className="login-card">
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 10px',
              borderRadius: 999,
              background: '#eef2ff',
              color: '#4f46e5',
              fontSize: 11.5,
              fontWeight: 600,
              marginBottom: 12,
            }}
          >
            Warehouse Operations Portal
          </div>
          <h2
            data-testid="login-heading"
            style={{ margin: '0 0 6px', fontSize: 23, fontWeight: 700, color: '#0f172a' }}
          >
            Sign in to ApexWMS
          </h2>
          <p style={{ margin: '0 0 22px', fontSize: 13.5, color: '#64748b' }}>
            Enter your warehouse operator credentials to access the dashboard.
          </p>

          {error && (
            <div
              id="login-error"
              data-testid="login-error"
              role="alert"
              className="alert-banner danger"
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form id="login-form" noValidate onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label" htmlFor="login-email">
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                />
                <input
                  id="login-email"
                  name="email"
                  data-testid="login-email-input"
                  type="email"
                  className="form-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="admin@wms.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  size={16}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: '#94a3b8',
                  }}
                />
                <input
                  id="login-password"
                  name="password"
                  data-testid="login-password-input"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  style={{ paddingLeft: 38, paddingRight: 40 }}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    border: 'none',
                    background: 'transparent',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              data-testid="login-submit-btn"
              className="btn btn-primary"
              style={{ width: '100%', padding: '11px 16px' }}
              disabled={submitting}
            >
              <span>{submitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="demo-box">
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Seeded Demo Credentials</div>
            <div>
              Email: <strong>admin@wms.com</strong>
            </div>
            <div style={{ marginBottom: 10 }}>
              Password: <strong>Admin@123</strong>
            </div>
            <button
              type="button"
              id="fill-demo-btn"
              data-testid="fill-demo-btn"
              className="btn btn-secondary btn-sm"
              onClick={handleFillDemo}
            >
              Fill Demo Credentials
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
