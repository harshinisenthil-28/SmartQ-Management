import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, Lock, Mail, ShieldCheck, Stethoscope, User, UserCog, ClipboardList } from 'lucide-react';
import FormInput from '../../components/forms/FormInput';
import BrandLogo from '../../components/layout/BrandLogo';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { ROLE_HOME_ROUTES, ROLES, STORAGE_KEYS } from '../../utils/constants';
import { readStorage } from '../../utils/storageUtils';

const DEMO_CARDS = [
  { role: ROLES.PATIENT, label: 'Patient', email: 'patient@hospital.com', icon: User },
  { role: ROLES.RECEPTIONIST, label: 'Receptionist', email: 'reception@hospital.com', icon: ClipboardList },
  { role: ROLES.DOCTOR, label: 'Doctor', email: 'doctor@hospital.com', icon: Stethoscope },
  { role: ROLES.ADMIN, label: 'Hospital Admin', email: 'admin@hospital.com', icon: UserCog },
];

export default function LoginPage() {
  const savedEmail = readStorage(STORAGE_KEYS.REMEMBER_EMAIL, '');
  const [email, setEmail] = useState(savedEmail || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(savedEmail));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  const { login, quickDemoLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    const res = await login({ email, password, rememberMe });
    setSubmitting(false);
    if (!res.success) {
      setError(res.error);
      return;
    }
    navigate(ROLE_HOME_ROUTES[res.user.role] || '/');
  };

  const handleQuickDemo = async (role) => {
    if (submitting) return;
    setSubmitting(true);
    const res = await quickDemoLogin(role);
    setSubmitting(false);
    if (res.success) {
      navigate(ROLE_HOME_ROUTES[res.user.role] || '/');
    } else {
      setError(res.error || 'Demo login failed.');
    }
  };

  const fillDemoCredentials = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Demo@123');
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="landing-container" style={{ paddingTop: '1.25rem' }}>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to Home
        </Link>
      </div>

      <div className="auth-container">
        <div className="auth-card">
          {/* Left Navy Brand Panel */}
          <div className="auth-side-panel">
            <div>
              <BrandLogo subtitle="Hospital Queue SaaS" />
              <h2 style={{ color: 'var(--color-white)', fontSize: '1.65rem', marginTop: '2rem' }}>
                Unified Portal Access
              </h2>
              <p style={{ color: 'var(--color-beige-warm)', marginTop: '0.65rem', fontSize: '0.93rem' }}>
                Sign in to access your role-specific workspace. All four portals share a single
                real-time hospital queue state in this demonstration.
              </p>

              <div
                style={{
                  marginTop: '1.75rem',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(232, 221, 200, 0.2)',
                }}
              >
                <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--color-beige-warm)' }}>
                  <ShieldCheck size={15} /> DEMO CREDENTIALS (Password: Demo@123)
                </div>
                <div className="flex flex-col gap-2 mt-3">
                  {DEMO_CARDS.map((item) => (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => fillDemoCredentials(item.email)}
                      style={{
                        textAlign: 'left',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.5rem 0.75rem',
                        color: 'var(--color-white)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.8rem',
                      }}
                    >
                      <span className="font-semibold">{item.label}</span>
                      <span style={{ color: 'var(--color-beige-warm)' }}>{item.email}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="text-xs mt-6" style={{ color: 'rgba(232,221,200,0.8)' }}>
              Frontend Demonstration Mode • Credentials are for demo evaluation only.
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="auth-form-panel">
            <h1 style={{ fontSize: '1.55rem' }}>Sign In to SmartQ</h1>
            <p className="text-sm text-slate mt-1 mb-4">
              Enter your credentials or choose a one-click demo role below.
            </p>

            {error && (
              <div
                className="mb-4"
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-error-bg)',
                  color: 'var(--color-error)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. patient@hospital.com"
                icon={Mail}
                required
              />

              <FormInput
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (Demo@123)"
                icon={Lock}
                required
              />

              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="flex items-center gap-2 text-sm text-slate" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '0.2rem 0.4rem' }}
                  onClick={() => setForgotOpen(true)}
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
                {submitting ? 'Signing In...' : 'Login to Dashboard'}
              </button>
            </form>

            <div className="mt-6" style={{ borderTop: '1px solid var(--color-border-beige)', paddingTop: '1.25rem' }}>
              <div className="text-xs font-bold text-slate mb-2" style={{ textTransform: 'uppercase' }}>
                Instant One-Click Demo Login
              </div>
              <div className="demo-role-grid">
                {DEMO_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.role}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleQuickDemo(card.role)}
                    >
                      <Icon size={15} /> {card.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="text-sm text-slate mt-6" style={{ textAlign: 'center' }}>
              New patient?{' '}
              <Link to="/register" className="font-bold text-navy" style={{ textDecoration: 'underline' }}>
                Create a Patient Account
              </Link>
            </p>
          </div>
        </div>
      </div>

      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Password Recovery (Demo Notice)"
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setForgotOpen(false)}>
            Got It
          </button>
        }
      >
        <div className="flex items-start gap-3">
          <Info size={20} className="text-info" style={{ flexShrink: 0 }} />
          <p className="text-sm text-slate">
            In this Phase 1 frontend demonstration, all demo accounts use the password{' '}
            <strong>Demo@123</strong>. Email-based password reset will be connected to the Java
            Spring Boot backend in Phase 2.
          </p>
        </div>
      </Modal>
    </div>
  );
}
