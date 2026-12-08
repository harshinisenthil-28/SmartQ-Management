import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Stethoscope,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { APPOINTMENT_STATUS, TIME_SLOTS } from '../../utils/constants';
import { formatDate, getTodayISO } from '../../utils/dateUtils';

const STEPS = [
  'Department',
  'Doctor',
  'Date',
  'Time Slot',
  'Review',
  'Confirm',
];

export default function BookAppointmentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { departments, doctors, appointments, bookAppointment } = useHospital();

  const initialDeptId = location.state?.departmentId || '';
  const initialDocId = location.state?.doctorId || '';

  const [step, setStep] = useState(initialDocId ? 3 : initialDeptId ? 2 : 1);
  const [departmentId, setDepartmentId] = useState(initialDeptId);
  const [doctorId, setDoctorId] = useState(initialDocId);
  const [date, setDate] = useState(getTodayISO());
  const [timeSlot, setTimeSlot] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);

  const activeDepartments = departments.filter((d) => d.isActive);
  const deptDoctors = useMemo(
    () =>
      doctors.filter(
        (d) => d.isActive && (!departmentId || d.departmentId === departmentId)
      ),
    [doctors, departmentId]
  );

  const selectedDept = departments.find((d) => d.id === departmentId);
  const selectedDoc = doctors.find((d) => d.id === doctorId);

  const bookedSlotsForDate = useMemo(() => {
    if (!doctorId || !date) return new Set();
    return new Set(
      appointments
        .filter(
          (a) =>
            a.doctorId === doctorId &&
            a.date === date &&
            a.status !== APPOINTMENT_STATUS.CANCELLED
        )
        .map((a) => a.timeSlot)
    );
  }, [appointments, doctorId, date]);

  const handleNext = () => {
    setError('');
    if (step === 1 && !departmentId) {
      setError('Please select a department to continue.');
      return;
    }
    if (step === 2 && !doctorId) {
      setError('Please select a doctor to continue.');
      return;
    }
    if (step === 3 && !date) {
      setError('Please pick an appointment date.');
      return;
    }
    if (step === 4 && !timeSlot) {
      setError('Please select an available time slot.');
      return;
    }
    setStep((s) => Math.min(6, s + 1));
  };

  const handleBack = () => {
    setError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleConfirm = async () => {
    const res = await bookAppointment({
      patientId: user.id,
      doctorId,
      departmentId,
      date,
      timeSlot,
      reason,
    });
    if (!res.success) {
      setError(res.error);
      return;
    }
    setConfirmedAppointment(res.appointment);
  };

  const resetBooking = () => {
    setConfirmedAppointment(null);
    setDepartmentId('');
    setDoctorId('');
    setTimeSlot('');
    setReason('');
    setStep(1);
    setError('');
  };

  if (confirmedAppointment) {
    return (
      <div className="card" style={{ maxWidth: '680px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', padding: '1rem 0 1.5rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--color-success-bg)',
              color: 'var(--color-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem',
            }}
          >
            <CheckCircle2 size={34} />
          </div>
          <h2 style={{ fontSize: '1.5rem' }}>Appointment Booked Successfully!</h2>
          <p className="text-sm text-slate mt-1">
            Your appointment is confirmed and visible across Reception and Doctor dashboards.
          </p>
        </div>

        <div className="card-beige grid-2" style={{ gap: '1rem' }}>
          <div>
            <div className="text-xs text-slate">Appointment ID</div>
            <div className="text-sm font-bold text-navy">{confirmedAppointment.id}</div>
          </div>
          <div>
            <div className="text-xs text-slate">Booking Status</div>
            <StatusBadge status={confirmedAppointment.status} />
          </div>
          <div>
            <div className="text-xs text-slate">Patient Name</div>
            <div className="text-sm font-bold text-navy">{confirmedAppointment.patientName}</div>
          </div>
          <div>
            <div className="text-xs text-slate">Doctor Name</div>
            <div className="text-sm font-bold text-navy">{confirmedAppointment.doctorName}</div>
          </div>
          <div>
            <div className="text-xs text-slate">Department</div>
            <div className="text-sm font-bold text-navy">{confirmedAppointment.departmentName}</div>
          </div>
          <div>
            <div className="text-xs text-slate">Date & Time Slot</div>
            <div className="text-sm font-bold text-navy">
              {formatDate(confirmedAppointment.date)} • {confirmedAppointment.timeSlot}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 flex-wrap mt-6">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/patient/appointments')}
          >
            View My Appointments
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              navigate('/patient/generate-token', {
                state: {
                  departmentId: confirmedAppointment.departmentId,
                  doctorId: confirmedAppointment.doctorId,
                },
              })
            }
          >
            Generate OPD Token
          </button>
          <button type="button" className="btn btn-outline" onClick={resetBooking}>
            Book Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Book Appointment</h2>
          <p className="page-description">
            Follow the 6-step workflow to schedule your consultation. You can go back at any step.
          </p>
        </div>
      </div>

      <div className="card">
        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const statusClass = step === num ? 'active' : step > num ? 'done' : '';
            return (
              <div key={label} className={`step-item ${statusClass}`}>
                <div className="step-circle">{step > num ? <Check size={14} /> : num}</div>
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        {error && (
          <div
            className="mb-4"
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-error-bg)',
              color: 'var(--color-error)',
              fontSize: '0.85rem',
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        {/* Step 1: Select Department */}
        {step === 1 && (
          <div>
            <h3 className="card-title mb-3">Step 1: Select Department</h3>
            <div className="grid-3">
              {activeDepartments.map((dept) => {
                const selected = departmentId === dept.id;
                return (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => {
                      setDepartmentId(dept.id);
                      setDoctorId('');
                      setError('');
                    }}
                    className="card"
                    style={{
                      textAlign: 'left',
                      borderColor: selected ? 'var(--color-navy)' : 'var(--color-border-beige)',
                      backgroundColor: selected ? 'var(--color-beige-light)' : 'var(--color-white)',
                      borderWidth: selected ? '2px' : '1px',
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="badge badge-gold">{dept.code}</span>
                      {selected && <CheckCircle2 size={18} className="text-navy" />}
                    </div>
                    <h4 style={{ fontSize: '1.05rem' }}>{dept.name}</h4>
                    <p className="text-xs text-slate mt-1">{dept.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Select Doctor */}
        {step === 2 && (
          <div>
            <h3 className="card-title mb-3">
              Step 2: Select Doctor ({selectedDept?.name || 'All'})
            </h3>
            <div className="grid-2">
              {deptDoctors.map((doc) => {
                const selected = doctorId === doc.id;
                const disabled = doc.availabilityStatus === 'UNAVAILABLE';
                return (
                  <button
                    key={doc.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setDoctorId(doc.id);
                      setError('');
                    }}
                    className="card"
                    style={{
                      textAlign: 'left',
                      borderColor: selected ? 'var(--color-navy)' : 'var(--color-border-beige)',
                      backgroundColor: selected ? 'var(--color-beige-light)' : 'var(--color-white)',
                      borderWidth: selected ? '2px' : '1px',
                      opacity: disabled ? 0.55 : 1,
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Stethoscope size={16} className="text-navy" />
                        <span className="font-bold text-navy">{doc.name}</span>
                      </div>
                      <StatusBadge status={doc.availabilityStatus} />
                    </div>
                    <div className="text-xs font-semibold text-gold">{doc.specialization}</div>
                    <div className="text-xs text-slate mt-2">
                      Hours: {doc.consultationHours} • Room {doc.roomNumber}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Select Date */}
        {step === 3 && (
          <div style={{ maxWidth: '420px' }}>
            <h3 className="card-title mb-3">Step 3: Select Appointment Date</h3>
            <div className="form-group">
              <label htmlFor="apt-date" className="form-label">
                Preferred Consultation Date
              </label>
              <input
                id="apt-date"
                type="date"
                className="form-input"
                min={getTodayISO()}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTimeSlot('');
                }}
              />
              <span className="text-xs text-slate">
                Working days for {selectedDoc?.name}:{' '}
                {selectedDoc?.workingDays?.join(', ') || 'Mon–Sat'}
              </span>
            </div>
          </div>
        )}

        {/* Step 4: Select Time Slot */}
        {step === 4 && (
          <div>
            <h3 className="card-title mb-3">
              Step 4: Select Available Time Slot ({formatDate(date)})
            </h3>
            <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
              {TIME_SLOTS.map((slot) => {
                const isBooked = bookedSlotsForDate.has(slot);
                const selected = timeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => {
                      setTimeSlot(slot);
                      setError('');
                    }}
                    className={`btn ${selected ? 'btn-primary' : 'btn-outline'}`}
                    style={{ justifyContent: 'center' }}
                  >
                    <Clock size={14} /> {slot} {isBooked ? '(Booked)' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 5: Review Details */}
        {step === 5 && (
          <div className="flex flex-col gap-4">
            <h3 className="card-title">Step 5: Review Booking Details</h3>
            <div className="card-beige grid-2" style={{ gap: '1rem' }}>
              <div>
                <div className="text-xs text-slate">Patient Name</div>
                <div className="text-sm font-bold text-navy">{user?.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate">Department</div>
                <div className="text-sm font-bold text-navy">{selectedDept?.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate">Doctor</div>
                <div className="text-sm font-bold text-navy">{selectedDoc?.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate">Appointment Date & Slot</div>
                <div className="text-sm font-bold text-navy">
                  {formatDate(date)} • {timeSlot}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="visit-reason" className="form-label">
                Visit Notes (Optional)
              </label>
              <textarea
                id="visit-reason"
                rows={3}
                className="form-textarea"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Briefly describe the purpose of your visit (e.g. routine checkup, follow-up)"
              />
            </div>
          </div>
        )}

        {/* Step 6: Confirm Appointment */}
        {step === 6 && (
          <div className="card-beige" style={{ textAlign: 'center', padding: '2rem' }}>
            <Calendar size={38} className="text-navy" style={{ margin: '0 auto 0.75rem' }} />
            <h3>Step 6: Confirm Your Appointment</h3>
            <p className="text-sm text-slate mt-2" style={{ maxWidth: '480px', margin: '0.5rem auto 1.25rem' }}>
              You are confirming an appointment with <strong>{selectedDoc?.name}</strong> (
              {selectedDept?.name}) on <strong>{formatDate(date)}</strong> at{' '}
              <strong>{timeSlot}</strong>.
            </p>
            <button type="button" className="btn btn-primary btn-lg" onClick={handleConfirm}>
              <CheckCircle2 size={18} /> Confirm Appointment
            </button>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div
          className="flex items-center justify-between mt-6"
          style={{ paddingTop: '1.25rem', borderTop: '1px solid var(--color-border-beige)' }}
        >
          <button
            type="button"
            className="btn btn-outline"
            disabled={step === 1}
            onClick={handleBack}
          >
            <ArrowLeft size={16} /> Previous Step
          </button>

          {step < 6 && (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              Next Step <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
