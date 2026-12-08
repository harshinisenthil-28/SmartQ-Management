import { useState } from 'react';
import { Mail, Phone, Save, Shield, User } from 'lucide-react';
import FormInput from '../../components/forms/FormInput';
import SelectInput from '../../components/forms/SelectInput';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { ROLES } from '../../utils/constants';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const {
    patients,
    doctors,
    receptionists,
  } = useHospital();

  // Pull freshest record from centralized state
  const liveRecord =
    user?.role === ROLES.PATIENT
      ? patients.find((p) => p.id === user.id)
      : user?.role === ROLES.DOCTOR
      ? doctors.find((d) => d.id === user.id)
      : user?.role === ROLES.RECEPTIONIST
      ? receptionists.find((r) => r.id === user.id)
      : user;

  const current = { ...user, ...liveRecord };

  const [form, setForm] = useState({
    name: current.name || '',
    email: current.email || '',
    phone: current.phone || '',
    gender: current.gender || 'Male',
    dob: current.dob || '',
    consultationHours: current.consultationHours || '',
    desk: current.desk || '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const updates = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      ...(user?.role === ROLES.PATIENT ? { gender: form.gender, dob: form.dob } : {}),
      ...(user?.role === ROLES.DOCTOR ? { consultationHours: form.consultationHours } : {}),
      ...(user?.role === ROLES.RECEPTIONIST ? { desk: form.desk } : {}),
    };

    await updateProfile(updates);
  };

  const initials = (current.name || 'U')
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Profile</h2>
          <p className="page-description">View and update your account information.</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="flex items-center gap-4 mb-6">
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-navy)',
                color: 'var(--color-beige-warm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                fontWeight: 800,
              }}
            >
              {initials}
            </div>
            <div>
              <h3 style={{ fontSize: '1.25rem' }}>{current.name}</h3>
              <p className="text-sm text-slate">{current.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <StatusBadge status="ACTIVE" label={user?.role} />
                {current.patientCode && (
                  <span className="badge badge-gold">{current.patientCode}</span>
                )}
                {current.employeeId && (
                  <span className="badge badge-gold">{current.employeeId}</span>
                )}
              </div>
            </div>
          </div>

          <div className="card-beige flex flex-col gap-2 text-sm">
            <div className="flex items-center gap-2">
              <Shield size={15} className="text-navy" />
              <span className="font-semibold">Role:</span>
              <span>{user?.role}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={15} className="text-navy" />
              <span className="font-semibold">Phone:</span>
              <span>{current.phone || '—'}</span>
            </div>
            {current.departmentName && (
              <div className="flex items-center gap-2">
                <User size={15} className="text-navy" />
                <span className="font-semibold">Department:</span>
                <span>{current.departmentName}</span>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title mb-4">Edit Profile Details</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormInput
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              icon={User}
              error={errors.name}
              required
            />
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              icon={Mail}
              error={errors.email}
              required
            />
            <FormInput
              label="Phone Number"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              icon={Phone}
              error={errors.phone}
              required
            />

            {user?.role === ROLES.PATIENT && (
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
                />
                <FormInput
                  label="Date of Birth"
                  name="dob"
                  type="date"
                  value={form.dob}
                  onChange={handleChange}
                />
              </div>
            )}

            {user?.role === ROLES.DOCTOR && (
              <FormInput
                label="Consultation Hours"
                name="consultationHours"
                value={form.consultationHours}
                onChange={handleChange}
              />
            )}

            {user?.role === ROLES.RECEPTIONIST && (
              <FormInput
                label="Assigned Desk"
                name="desk"
                value={form.desk}
                onChange={handleChange}
              />
            )}

            <button type="submit" className="btn btn-primary mt-2">
              <Save size={16} /> Save Profile Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
