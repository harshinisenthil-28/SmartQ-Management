import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Baby,
  BellRing,
  Bone,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Ear,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Ticket,
  Users,
} from 'lucide-react';
import BrandLogo from '../../components/layout/BrandLogo';
import hospitalHeroImg from '../../assets/hospital-hero.jpg';

const DEPARTMENTS_PREVIEW = [
  { name: 'General Medicine', code: 'GM', icon: Stethoscope },
  { name: 'Cardiology', code: 'CD', icon: HeartPulse },
  { name: 'Orthopedics', code: 'OR', icon: Bone },
  { name: 'Dermatology', code: 'DM', icon: Sparkles },
  { name: 'Pediatrics', code: 'PD', icon: Baby },
  { name: 'ENT', code: 'EN', icon: Ear },
];

const BENEFITS = [
  {
    icon: Ticket,
    title: 'Digital Token Generation',
    desc: 'Generate doctor-wise OPD tokens online or at the reception desk in seconds with zero paper slips.',
  },
  {
    icon: Activity,
    title: 'Real-Time Queue Tracking',
    desc: 'Monitor your live queue position, currently consulting token, and estimated wait time transparently.',
  },
  {
    icon: Clock,
    title: 'Reduced Waiting Time',
    desc: 'Arrive right on time as your turn approaches instead of spending hours in crowded waiting halls.',
  },
  {
    icon: CalendarCheck2,
    title: 'Easy Appointment Booking',
    desc: 'Browse departments, check doctor availability, and reserve your preferred time slot in 6 simple steps.',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose Department & Doctor',
    desc: 'Select from 6 specialized hospital departments and view live doctor availability.',
  },
  {
    step: '02',
    title: 'Book Slot or Generate Token',
    desc: 'Schedule an advance appointment or generate an instant sequential digital token.',
  },
  {
    step: '03',
    title: 'Track Live Queue Position',
    desc: 'Follow real-time token updates and receive alerts when your consultation turn approaches.',
  },
  {
    step: '04',
    title: 'Consult Without Stress',
    desc: 'Walk directly into the consultation room when called—with full transparency for everyone.',
  },
];

const FEATURES = [
  {
    role: 'For Patients',
    points: [
      'Instant digital token generation & printable receipt',
      'Live queue tracker with estimated wait duration',
      '6-step guided appointment booking & cancellation',
      'Real-time notifications when your turn approaches',
    ],
  },
  {
    role: 'For Receptionists',
    points: [
      'Fast walk-in patient registration & record lookup',
      'Unified walk-in & online tokens in one doctor queue',
      'Controlled priority flagging for senior/urgent cases',
      'Department & doctor-wise queue filter controls',
    ],
  },
  {
    role: 'For Doctors & Admins',
    points: [
      'One-click Call Next, Start, Complete & Skip controls',
      'Strict single-active-consultation workflow protection',
      'Hospital-wide analytics charts & performance reports',
      'Full management of doctors, departments & staff',
    ],
  },
];

const CURRENT_YEAR = new Date().getFullYear();

function WatermarkBackdrop() {
  return (
    <div className="hero-watermark-bg" aria-hidden="true">
      <img src={hospitalHeroImg} alt="" className="hero-watermark-img" />
    </div>
  );
}

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="public-nav">
        <div className="public-nav-inner">
          <Link to="/">
            <BrandLogo dark subtitle="Care Hospital & OPD" />
          </Link>
          <nav className="public-links" aria-label="Primary">
            <a href="#home" className="public-link">Home</a>
            <a href="#features" className="public-link">Features</a>
            <a href="#how-it-works" className="public-link">How It Works</a>
            <a href="#about" className="public-link">About</a>
          </nav>
          <div className="public-actions">
            <Link to="/login" className="btn btn-outline btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main id="home" style={{ flex: 1 }}>
        {/* Hero */}
        <section className="hero-section">
          <WatermarkBackdrop />

          <div className="landing-container hero-center-content">
            <h1 className="hero-title">
              Skip the Waiting.
              <br />
              Experience Smarter Healthcare.
            </h1>
            <p className="hero-subtitle">
              Manage hospital appointments, generate digital tokens and track your queue in real
              time. Spend less time waiting and more time focusing on your health.
            </p>
            <div className="hero-cta-group">
              <Link to="/login" className="btn btn-primary btn-lg">
                Get Your Token <ArrowRight size={18} />
              </Link>
              <a href="#features" className="btn btn-secondary btn-lg">
                Explore Features
              </a>
            </div>

            <div className="flex items-center justify-center gap-6 flex-wrap mt-6" style={{ paddingTop: '1rem' }}>
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <CheckCircle2 size={16} className="text-success" /> 6 Clinical Departments
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <CheckCircle2 size={16} className="text-success" /> Doctor-Wise OPD Queues
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <CheckCircle2 size={16} className="text-success" /> Instant Digital Check-In
              </div>
            </div>
          </div>
        </section>

        {/* Hospital Specialties Strip */}
        <section
          style={{
            backgroundColor: 'var(--color-white)',
            borderBottom: '1px solid var(--color-border-beige)',
            padding: '1.5rem 0',
          }}
        >
          <div className="landing-container">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <span className="text-xs font-bold text-slate" style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                OPD Specialties Available
              </span>
              <div className="flex items-center gap-4 flex-wrap">
                {DEPARTMENTS_PREVIEW.map((dept) => {
                  const Icon = dept.icon;
                  return (
                    <div key={dept.code} className="flex items-center gap-2 text-sm font-semibold text-navy">
                      <Icon size={15} className="text-gold" />
                      <span>{dept.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Key Benefits */}
        <section className="section-pad section-watermark-host">
          <WatermarkBackdrop />
          <div className="landing-container">
            <div className="section-header">
              <span className="section-eyebrow">Key Benefits</span>
              <h2 className="section-title">Designed for Calm, Predictable OPD Visits</h2>
              <p className="text-slate">
                Eliminate manual registers and crowded waiting rooms with transparent digital queuing.
              </p>
            </div>
            <div className="grid-2" style={{ gap: '1.25rem' }}>
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="card flex items-start gap-4">
                    <div className="stat-icon-wrap gold">
                      <Icon size={22} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>{item.title}</h3>
                      <p className="text-sm text-slate">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="section-pad section-watermark-host"
          style={{
            backgroundColor: 'var(--color-beige-light)',
            borderTop: '1px solid var(--color-border-beige)',
            borderBottom: '1px solid var(--color-border-beige)',
          }}
        >
          <WatermarkBackdrop />
          <div className="landing-container">
            <div className="section-header">
              <span className="section-eyebrow">Workflow</span>
              <h2 className="section-title">How SmartQ Works</h2>
              <p className="text-slate">
                Four simple steps connect patients, receptionists, and doctors on one live queue.
              </p>
            </div>
            <div className="grid-2" style={{ gap: '1.25rem' }}>
              {HOW_IT_WORKS.map((item) => (
                <div key={item.step} className="card flex items-start gap-4">
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-navy)',
                      color: 'var(--color-beige-warm)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {item.step}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '0.3rem' }}>{item.title}</h3>
                    <p className="text-sm text-slate">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="section-pad section-watermark-host">
          <WatermarkBackdrop />
          <div className="landing-container">
            <div className="section-header">
              <span className="section-eyebrow">Platform Capabilities</span>
              <h2 className="section-title">Built Around Every Hospital Role</h2>
              <p className="text-slate">
                A unified source of truth connecting patients, reception desks, doctors, and administrators.
              </p>
            </div>
            <div className="grid-3">
              {FEATURES.map((group) => (
                <div key={group.role} className="card">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>{group.role}</h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                    {group.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-slate">
                        <CheckCircle2 size={16} className="text-success" style={{ flexShrink: 0, marginTop: '3px' }} />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="landing-stats-band">
          <div className="landing-container">
            <div className="grid-3" style={{ textAlign: 'center', gap: '2rem' }}>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-beige-warm)' }}>
                  45%
                </div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  Reduction in OPD Lobby Waiting Time
                </div>
              </div>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-beige-warm)' }}>
                  6 Departments
                </div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  Independent Doctor-Wise Live Queues
                </div>
              </div>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-beige-warm)' }}>
                  100%
                </div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  Real-Time Queue Visibility for Patients
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Choose Us / About */}
        <section id="about" className="section-pad section-watermark-host">
          <WatermarkBackdrop />
          <div className="landing-container">
            <div className="card-beige flex items-center justify-between flex-wrap gap-6" style={{ padding: '2.25rem' }}>
              <div style={{ maxWidth: '640px' }}>
                <span className="section-eyebrow">Why Choose SmartQHealth</span>
                <h2 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>
                  Modern Healthcare Operations Without Complexity
                </h2>
                <p className="text-slate mb-4">
                  SmartQ Care Hospital Queue Management digitizes patient registration, unifies walk-in
                  and scheduled consultations, and provides instant status transparency across every counter.
                </p>
                <div className="flex items-center gap-4 flex-wrap text-sm font-semibold text-navy">
                  <span className="flex items-center gap-1">
                    <ShieldCheck size={16} className="text-success" /> Role-Separated Portals
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={16} className="text-navy" /> Controlled Priority Handling
                  </span>
                  <span className="flex items-center gap-1">
                    <BellRing size={16} className="text-gold" /> Instant Turn Alerts
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Link to="/login" className="btn btn-primary btn-lg">
                  Explore Live Demo <ArrowRight size={18} />
                </Link>
                <Link to="/register" className="btn btn-outline">
                  Register as Patient
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <div className="landing-container">
          <div className="flex items-center justify-between flex-wrap gap-4 pb-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '1.5rem' }}>
            <BrandLogo subtitle="Hospital Queue Management" />
            <div className="flex items-center gap-4 flex-wrap text-sm">
              <a href="#home">Home</a>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <Link to="/login">Demo Login</Link>
              <Link to="/register">Patient Registration</Link>
            </div>
          </div>
          <div className="flex items-center justify-between flex-wrap gap-2 mt-4 text-xs" style={{ opacity: 0.8 }}>
            <span>© {CURRENT_YEAR} SmartQHealth — Smart Queue Management System for Hospitals.</span>
            <span>Phase 1 Frontend Demonstration • Sample Hospital Data</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
