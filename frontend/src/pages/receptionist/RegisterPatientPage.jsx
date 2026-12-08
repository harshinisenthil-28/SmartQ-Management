import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Mail, Phone, Ticket, User, UserPlus } from 'lucide-react';
import FormInput from '../../components/forms/FormInput';
import SelectInput from '../../components/forms/SelectInput';
import SearchBar from '../../components/common/SearchBar';
import { useHospital } from '../../context/HospitalContext';
import { useNotification } from '../../context/NotificationContext';
import { ROLES } from '../../utils/constants';

export default function RegisterPatientPage() {
  const navigate = useNavigate();
  const { patients, departments, doctors, registerPatient, generateToken } = useHospital();
  const { showToast } = useNotification();

  const [lookupQuery, setLookupQuery] = useState('');
  const [selectedExisting, setSelectedExisting] = useState(null);
  const [issueImmediateToken, setIssueImmediateToken] = useState(true);

  const [form, setForm] = useState({
    name: '',
    dob: '',
    age: '',
    gender: '',
    phone: '',
    email: '',
    departmentId: 'dept-1',
    doctorId: '',
  });
  const [errors, setErrors] = useState({});

  const matchingPatients = useMemo(() => {
    if (!lookupQuery.trim()) return patients.slice(0, 5);
    const q = lookupQuery.toLowerCase();
    return patients
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          p.patientCode.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [patients, lookupQuery]);

  const deptDoctors = useMemo(
    () =>
      doctors.filter(
        (d) => d.isActive && (!form.departmentId || d.departmentId === form.departmentId)
      ),
    [doctors, form.departmentId]
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'departmentId' ? { doctorId: '' } : {}),
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSelectExisting = (pat) => {
    setSelectedExisting(pat);
    showToast({
      type: 'info',
      title: 'Existing Patient Selected',
      message: `${pat.name} (${pat.patientCode}) selected for walk-in token.`,
    });
  };

  const computeDobFromAge = (ageVal) => {
    const yrs = parseInt(ageVal, 10);
    if (Number.isNaN(yrs) || yrs <= 0) return '';
    const d = new Date();
    d.setFullYear(d.getFullYear() - yrs);
    return d.toISOString().split('T')[0];
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.dob && !form.age) nextErrors.dob = 'Provide either Date of Birth or Age.';
    if (!form.gender) nextErrors.gender = 'Select gender.';
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Valid 10-digit phone number required.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Valid email address required.';
    }
    if (issueImmediateToken) {
      if (!form.departmentId) nextErrors.departmentId = 'Select department.';
      if (!form.doctorId) nextErrors.doctorId = 'Select consulting doctor.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const resolvedDob = form.dob || computeDobFromAge(form.age);
    const res = await registerPatient({
      name: form.name,
      dob: resolvedDob,
      gender: form.gender,
      phone: form.phone,
      email: form.email,
    });

    if (!res.success) {
      setErrors({ email: res.error });
      return;
    }

    showToast({
      type: 'success',
      title: 'Patient Registered',
      message: `${res.patient.name} (${res.patient.patientCode}) saved.`,
    });

    if (issueImmediateToken && form.doctorId) {
      const tokRes = await generateToken({
        patientId: res.patient.id,
        doctorId: form.doctorId,
        visitType: 'Walk-in',
        actorRole: ROLES.RECEPTIONIST,
      });
      if (tokRes.success) {
        navigate('/receptionist/queues');
        return;
      }
    }

    setForm({
      name: '',
      dob: '',
      age: '',
      gender: '',
      phone: '',
      email: '',
      departmentId: 'dept-1',
      doctorId: '',
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Register Patient</h2>
          <p className="page-description">
            Search existing patients or register a new walk-in patient into centralized state.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* New Patient Registration Form */}
        <div className="card">
          <h3 className="card-title mb-4">New Patient Registration Form</h3>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <FormInput
              label="Full Name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Karthikeyan Subramanian"
              icon={User}
              error={errors.name}
              required
            />

            <div className="form-grid">
              <FormInput
                label="Date of Birth"
                name="dob"
                type="date"
                value={form.dob}
                onChange={handleChange}
                error={errors.dob}
              />
              <FormInput
                label="Or Age (Years)"
                name="age"
                type="number"
                min="0"
                max="120"
                value={form.age}
                onChange={handleChange}
                placeholder="e.g. 34"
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

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="patient@example.com"
              icon={Mail}
              error={errors.email}
              required
            />

            <div className="form-grid">
              <SelectInput
                label="Department"
                name="departmentId"
                value={form.departmentId}
                onChange={handleChange}
                options={departments
                  .filter((d) => d.isActive)
                  .map((d) => ({ value: d.id, label: d.name }))}
                error={errors.departmentId}
              />
              <SelectInput
                label="Doctor"
                name="doctorId"
                value={form.doctorId}
                onChange={handleChange}
                options={deptDoctors.map((doc) => ({
                  value: doc.id,
                  label: `${doc.name} (${doc.availabilityStatus})`,
                }))}
                placeholder="Select doctor"
                error={errors.doctorId}
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-navy" style={{ cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={issueImmediateToken}
                onChange={(e) => setIssueImmediateToken(e.target.checked)}
              />
              <span>Generate walk-in OPD token immediately after registration</span>
            </label>

            <button type="submit" className="btn btn-primary w-full mt-2">
              <UserPlus size={16} /> Register Patient
            </button>
          </form>
        </div>

        {/* Lookup Existing Patient */}
        <div className="card">
          <h3 className="card-title mb-2">Lookup Existing Patient</h3>
          <p className="text-xs text-slate mb-4">
            Avoid duplicate entries by searching existing patient records before registering.
          </p>

          <SearchBar
            value={lookupQuery}
            onChange={setLookupQuery}
            placeholder="Search by name, phone, email, or PAT ID..."
            className="mb-4"
          />

          <div className="flex flex-col gap-2">
            {matchingPatients.map((pat) => {
              const isSelected = selectedExisting?.id === pat.id;
              return (
                <div
                  key={pat.id}
                  className="card-beige flex items-center justify-between gap-2 flex-wrap"
                  style={{
                    padding: '0.8rem 1rem',
                    borderColor: isSelected ? 'var(--color-navy)' : 'var(--color-border-beige)',
                  }}
                >
                  <div>
                    <div className="text-sm font-bold text-navy">
                      {pat.name}{' '}
                      <span className="text-xs font-semibold text-gold">({pat.patientCode})</span>
                    </div>
                    <div className="text-xs text-slate">
                      {pat.phone} • {pat.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleSelectExisting(pat)}
                    >
                      {isSelected ? <CheckCircle2 size={14} /> : 'Select'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        navigate('/receptionist/generate-token', {
                          state: { patientId: pat.id },
                        })
                      }
                    >
                      <Ticket size={14} /> Token
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
