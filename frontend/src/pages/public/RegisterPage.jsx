import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Mail, Phone, User } from 'lucide-react';
import FormInput from '../../components/forms/FormInput';
import SelectInput from '../../components/forms/SelectInput';
import BrandLogo from '../../components/layout/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';

import { getTodayISO } from '../../utils/dateUtils';

const MAX_DOB = getTodayISO();

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    dob: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [registered, setRegistered] = useState(false);

  const { registerPatient } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (!form.gender) nextErrors.gender = 'Please select gender.';
    if (!form.dob) nextErrors.dob = 'Date of birth is required.';
    if (!form.password || form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);
    const res = await registerPatient(form);
    setSubmitting(false);
    if (!res.success) {
      setErrors({ email: res.error });
      return;
    }

    setRegistered(true);
    showToast({
      type: 'success',
      title: 'Registration Successful',
      message: 'Your patient account has been created. Redirecting to login...',
    });

    setTimeout(() => {
      navigate('/login');
    }, 1500);
  };

  return (
    <div className="auth-page">
      <div className="landing-container flex items-center justify-between" style={{ paddingTop: '1.25rem' }}>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <BrandLogo dark />
      </div>

      <div className="auth-container">
        <div className="auth-card auth-card-narrow">
          <div className="auth-form-panel">
            <h1 style={{ fontSize: '1.55rem' }}>Patient Registration</h1>
            <p className="text-sm text-slate mt-1 mb-4">
              Create your SmartQ patient account to book appointments and generate digital OPD tokens.
            </p>

            {registered ? (
              <div className="card-beige" style={{ textAlign: 'center', padding: '2rem' }}>
                <CheckCircle2 size={42} className="text-success" style={{ margin: '0 auto 0.75rem' }} />
                <h3>Account Created Successfully!</h3>
                <p className="text-sm text-slate mt-2">
                  Redirecting you to the login page with your new credentials...
                </p>
                <Link to="/login" className="btn btn-primary btn-sm mt-4">
                  Proceed to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <FormInput
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Rajeshwari Iyer"
                  icon={User}
                  error={errors.name}
                  required
                />

                <div className="form-grid">
                  <FormInput
                    label="Email Address"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    icon={Mail}
                    error={errors.email}
                    required
                  />
                  <FormInput
                    label="Phone Number"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    icon={Phone}
                    error={errors.phone}
                    required
                  />
                </div>

                <div className="form-grid">
                  <SelectInput
                    label="Gender"
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    options={[
                      { value: 'Male', label: 'Male' },
                      { value: 'Female', label: 'Female' },
                      { value: 'Other', label: 'Other' },
                    ]}
                    error={errors.gender}
                    required
                  />
                  <FormInput
                    label="Date of Birth"
                    name="dob"
                    type="date"
                    value={form.dob}
                    onChange={handleChange}
                    max={MAX_DOB}
                    error={errors.dob}
                    required
                  />
                </div>

                <div className="form-grid">
                  <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    icon={Lock}
                    error={errors.password}
                    required
                  />
                  <FormInput
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    icon={Lock}
                    error={errors.confirmPassword}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full mt-2" disabled={submitting}>
                  {submitting ? 'Creating Account...' : 'Register Patient Account'}
                </button>
              </form>
            )}

            <p className="text-sm text-slate mt-6" style={{ textAlign: 'center' }}>
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-navy" style={{ textDecoration: 'underline' }}>
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
