import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Phone } from 'lucide-react';
import DoctorCard from '../../components/dashboard/DoctorCard';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { DOCTOR_AVAILABILITY } from '../../utils/constants';
import { getGreeting } from '../../utils/dateUtils';

export default function PatientDashboard() {
  const { user } = useAuth();
  const { departments, doctors, settings } = useHospital();
  const navigate = useNavigate();

  const [selectedDeptId, setSelectedDeptId] = useState('ALL');
  const firstName = (user?.name || 'Arun').split(' ')[0];

  const activeDepartments = useMemo(
    () => departments.filter((d) => d.isActive),
    [departments]
  );

  const availableDoctors = useMemo(
    () =>
      doctors.filter(
        (doc) =>
          doc.isActive &&
          doc.availabilityStatus !== DOCTOR_AVAILABILITY.UNAVAILABLE &&
          (selectedDeptId === 'ALL' || doc.departmentId === selectedDeptId)
      ),
    [doctors, selectedDeptId]
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Hospital Name & 5-Line Overview */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div className="flex items-start justify-between flex-wrap gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="stat-icon-wrap gold" style={{ width: '50px', height: '50px' }}>
              <Building2 size={24} />
            </div>
            <div>
              <div className="text-xs font-bold text-gold" style={{ letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {getGreeting()}, {firstName} • Welcome to
              </div>
              <h2 style={{ fontSize: '1.65rem', marginTop: '0.15rem' }}>
                {settings.hospitalName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-wrap text-xs text-slate">
            <span className="flex items-center gap-1">
              <MapPin size={14} className="text-navy" /> {settings.address}
            </span>
            <span className="flex items-center gap-1">
              <Phone size={14} className="text-navy" /> {settings.phone}
            </span>
          </div>
        </div>

        <p
          className="text-sm"
          style={{
            color: 'var(--color-slate-blue)',
            lineHeight: 1.75,
            maxWidth: '920px',
            marginTop: '0.75rem',
          }}
        >
          SmartQ Care Multi-Specialty Hospital is a premier patient-first healthcare center committed
          to delivering timely, compassionate, and evidence-based medical care across six core
          outpatient specialties. Our experienced physicians collaborate across General Medicine,
          Cardiology, Orthopedics, Dermatology, Pediatrics, and ENT to provide accurate diagnosis
          and personalized treatment plans. With our integrated digital OPD queue and appointment
          system, you can effortlessly choose your preferred specialist, reserve consultation slots,
          and track your turn from anywhere without standing in crowded waiting lines.
        </p>
      </div>

      {/* Available Doctors List with Experience */}
      <div className="card" style={{ padding: '1.75rem' }}>
        <div className="card-header" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h3 className="card-title" style={{ fontSize: '1.28rem' }}>
              Available Doctors in Hospital
            </h3>
            <p className="card-subtitle">
              Browse consulting specialists, their clinical experience, and OPD timings
            </p>
          </div>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '220px' }}
            value={selectedDeptId}
            onChange={(e) => setSelectedDeptId(e.target.value)}
            aria-label="Filter available doctors by department"
          >
            <option value="ALL">All Departments ({availableDoctors.length})</option>
            {activeDepartments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid-2" style={{ gap: '1.5rem' }}>
          {availableDoctors.map((doc) => (
            <DoctorCard
              key={doc.id}
              doctor={doc}
              onBook={(d) =>
                navigate('/patient/book-appointment', {
                  state: { departmentId: d.departmentId, doctorId: d.id },
                })
              }
              onGenerateToken={(d) =>
                navigate('/patient/generate-token', {
                  state: { departmentId: d.departmentId, doctorId: d.id },
                })
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
