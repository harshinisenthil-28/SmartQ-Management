import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Calendar,
  CheckCircle2,
  Clock,
  ListOrdered,
  Ticket,
  UserPlus,
  Users,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useHospital } from '../../context/HospitalContext';
import { TOKEN_STATUS } from '../../utils/constants';
import { formatDate, getTodayISO } from '../../utils/dateUtils';

export default function ReceptionistDashboard() {
  const navigate = useNavigate();
  const { patients, departments, doctors, tokens, appointments } = useHospital();
  const today = getTodayISO();

  const stats = useMemo(() => {
    const registrationsToday = patients.filter((p) => p.registrationDate === today).length;
    const todayTokens = tokens.filter((t) => t.sessionDate === today);
    const waitingCount = todayTokens.filter((t) => t.status === TOKEN_STATUS.WAITING).length;
    const completedCount = todayTokens.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length;
    const activeDoctorQueues = new Set(
      todayTokens
        .filter((t) =>
          [TOKEN_STATUS.WAITING, TOKEN_STATUS.CALLED, TOKEN_STATUS.IN_CONSULTATION].includes(
            t.status
          )
        )
        .map((t) => t.doctorId)
    ).size;

    return {
      registrationsToday,
      activeDoctorQueues,
      waitingCount,
      completedCount,
    };
  }, [patients, tokens, today]);

  const deptSummary = useMemo(() => {
    return departments
      .filter((d) => d.isActive)
      .map((dept) => {
        const deptTokens = tokens.filter(
          (t) => t.departmentId === dept.id && t.sessionDate === today
        );
        const waiting = deptTokens.filter((t) => t.status === TOKEN_STATUS.WAITING).length;
        const serving = deptTokens.filter(
          (t) => t.status === TOKEN_STATUS.IN_CONSULTATION || t.status === TOKEN_STATUS.CALLED
        ).length;
        const completed = deptTokens.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length;
        const activeDocs = doctors.filter(
          (doc) => doc.departmentId === dept.id && doc.availabilityStatus === 'AVAILABLE'
        ).length;
        return { ...dept, waiting, serving, completed, activeDocs };
      });
  }, [departments, doctors, tokens, today]);

  const todayAppointments = useMemo(
    () => appointments.filter((a) => a.date === today),
    [appointments, today]
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Reception Desk Overview</h2>
          <p className="page-description">
            Manage walk-in registrations, issue OPD tokens, and coordinate doctor-wise queues.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/receptionist/register-patient')}
          >
            <UserPlus size={16} /> Register Patient
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/receptionist/generate-token')}
          >
            <Ticket size={16} /> Walk-in Token
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => navigate('/receptionist/queues')}
          >
            <ListOrdered size={16} /> Manage Queues
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Registrations Today"
          value={stats.registrationsToday}
          subtitle={`${patients.length} total registered patients`}
          icon={Users}
          accent="gold"
        />
        <StatCard
          title="Active Queues"
          value={stats.activeDoctorQueues}
          subtitle="Doctor queues running today"
          icon={Activity}
        />
        <StatCard
          title="Waiting Patients"
          value={stats.waitingCount}
          subtitle="Currently in OPD waiting queues"
          icon={Clock}
          accent="gold"
        />
        <StatCard
          title="Completed Consultations"
          value={stats.completedCount}
          subtitle="Completed today"
          icon={CheckCircle2}
        />
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Department-wise Queue Summary */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Department-Wise Queue Summary</h3>
              <p className="card-subtitle">Live snapshot across all 6 OPD departments</p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {deptSummary.map((dept) => (
              <div
                key={dept.id}
                className="card-beige flex items-center justify-between gap-2 flex-wrap"
                style={{ padding: '0.8rem 1rem' }}
              >
                <div>
                  <div className="text-sm font-bold text-navy">{dept.name}</div>
                  <div className="text-xs text-slate">{dept.activeDocs} doctor(s) available</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="badge badge-waiting">{dept.waiting} Waiting</span>
                  <span className="badge badge-in-consultation">{dept.completed} Done</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Patient Registrations */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Recent Patient Registrations</h3>
              <p className="card-subtitle">Latest patient profiles in centralized registry</p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/receptionist/patients')}
            >
              View All
            </button>
          </div>
          <div className="flex flex-col gap-2">
            {patients.slice(0, 5).map((pat) => (
              <div
                key={pat.id}
                className="card-beige flex items-center justify-between gap-2"
                style={{ padding: '0.8rem 1rem' }}
              >
                <div>
                  <div className="text-sm font-bold text-navy">{pat.name}</div>
                  <div className="text-xs text-slate">
                    {pat.patientCode} • {pat.phone}
                  </div>
                </div>
                <span className="text-xs font-semibold text-navy">
                  {formatDate(pat.registrationDate)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's Appointments */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Today’s Appointments</h3>
            <p className="card-subtitle">Scheduled visits for {formatDate(today)}</p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => navigate('/receptionist/appointments')}
          >
            <Calendar size={14} /> All Appointments
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {todayAppointments.length === 0 ? (
            <p className="text-sm text-slate">No appointments scheduled for today.</p>
          ) : (
            todayAppointments.map((apt) => (
              <div
                key={apt.id}
                className="card-beige flex items-center justify-between gap-3 flex-wrap"
                style={{ padding: '0.85rem 1rem' }}
              >
                <div>
                  <div className="text-sm font-bold text-navy">
                    {apt.patientName} ({apt.id})
                  </div>
                  <div className="text-xs text-slate">
                    {apt.doctorName} • {apt.departmentName} • {apt.timeSlot}
                  </div>
                </div>
                <StatusBadge status={apt.status} />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
