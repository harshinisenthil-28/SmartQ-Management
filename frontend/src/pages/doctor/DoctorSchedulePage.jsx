import { Calendar, Clock, Coffee, MapPin } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { DOCTOR_AVAILABILITY } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';

export default function DoctorSchedulePage() {
  const { user } = useAuth();
  const { doctors, appointments, updateDoctor } = useHospital();

  const doctor = doctors.find((d) => d.id === user?.id) || doctors[0];
  const docAppointments = appointments.filter(
    (a) => a.doctorId === doctor?.id && a.status !== 'CANCELLED'
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Schedule & Availability</h2>
          <p className="page-description">
            View your OPD consulting hours, working days, break times, and upcoming appointments.
          </p>
        </div>
        {doctor && (
          <div className="flex items-center gap-2">
            <select
              className="form-select"
              value={doctor.availabilityStatus}
              onChange={(e) =>
                updateDoctor(doctor.id, { availabilityStatus: e.target.value })
              }
              aria-label="Update availability status"
            >
              <option value={DOCTOR_AVAILABILITY.AVAILABLE}>Available</option>
              <option value={DOCTOR_AVAILABILITY.ON_BREAK}>On Break</option>
              <option value={DOCTOR_AVAILABILITY.UNAVAILABLE}>Unavailable</option>
            </select>
          </div>
        )}
      </div>

      <div className="grid-2">
        <div className="card flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="card-title">OPD Consulting Hours</h3>
            <StatusBadge status={doctor?.availabilityStatus} />
          </div>

          <div className="card-beige flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Clock size={18} className="text-navy" />
              <div>
                <div className="text-xs text-slate">Available Hours</div>
                <div className="text-sm font-bold text-navy">{doctor?.consultationHours}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Coffee size={18} className="text-gold" />
              <div>
                <div className="text-xs text-slate">Break Time</div>
                <div className="text-sm font-bold text-navy">{doctor?.breakTime}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin size={18} className="text-navy" />
              <div>
                <div className="text-xs text-slate">Consultation Room</div>
                <div className="text-sm font-bold text-navy">
                  {doctor?.roomNumber} • {doctor?.departmentName}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate mb-2">WORKING DAYS</div>
            <div className="flex items-center gap-2 flex-wrap">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => {
                const active = doctor?.workingDays?.includes(day);
                return (
                  <span
                    key={day}
                    className={`badge ${active ? 'badge-in-consultation' : 'badge-skipped'}`}
                  >
                    {day}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Scheduled Appointments</h3>
              <p className="card-subtitle">Upcoming and today’s booked patient slots</p>
            </div>
            <Calendar size={18} className="text-navy" />
          </div>

          <div className="flex flex-col gap-2">
            {docAppointments.length === 0 ? (
              <p className="text-sm text-slate">No upcoming appointments scheduled.</p>
            ) : (
              docAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="card-beige flex items-center justify-between gap-3"
                  style={{ padding: '0.8rem 1rem' }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="text-sm font-bold text-navy">
                      {apt.patientName} ({apt.id})
                    </div>
                    <div className="text-xs text-slate">
                      {formatDate(apt.date)} • {apt.timeSlot}
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
