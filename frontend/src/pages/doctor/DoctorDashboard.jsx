import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Flag,
  PauseCircle,
  PlayCircle,
  UserCheck,
  Users,
  Volume2,
} from 'lucide-react';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { TOKEN_STATUS } from '../../utils/constants';
import {
  calculateDurationMinutes,
  formatOrdinal,
  formatTime,
  getGreeting,
  getTodayISO,
} from '../../utils/dateUtils';
import { getDoctorQueue } from '../../utils/queueUtils';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const {
    tokens,
    pausedDoctorIds,
    settings,
    callNextPatient,
    startConsultation,
    completeConsultation,
    togglePauseQueue,
  } = useHospital();
  const navigate = useNavigate();

  const doctorId = user?.id || 'doc-1';
  const today = getTodayISO();
  const isPaused = pausedDoctorIds.includes(doctorId);

  const docQueue = useMemo(
    () => getDoctorQueue(tokens, doctorId, today),
    [tokens, doctorId, today]
  );

  const inConsultation = docQueue.find((t) => t.status === TOKEN_STATUS.IN_CONSULTATION) || null;
  const calledToken = docQueue.find((t) => t.status === TOKEN_STATUS.CALLED) || null;
  const waitingList = docQueue.filter((t) => t.status === TOKEN_STATUS.WAITING);
  const completedList = docQueue.filter((t) => t.status === TOKEN_STATUS.COMPLETED);

  const currentPatient = inConsultation || calledToken || null;
  const nextPatient = inConsultation ? calledToken || waitingList[0] || null : waitingList[0] || null;

  const avgDuration = useMemo(() => {
    const durations = completedList
      .map((t) => calculateDurationMinutes(t.consultationStartTime, t.consultationEndTime))
      .filter((d) => d !== null);
    if (!durations.length) return settings.defaultConsultationMinutes;
    return Math.round(durations.reduce((a, b) => a + b, 0) / durations.length);
  }, [completedList, settings.defaultConsultationMinutes]);

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">
            {getGreeting()}, {user?.name || 'Doctor'}!
          </h2>
          <p className="page-description">
            {user?.departmentName || 'General Medicine'} • Manage your live OPD consultation queue.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm ${isPaused ? 'btn-success' : 'btn-secondary'}`}
            onClick={() => togglePauseQueue(doctorId)}
          >
            {isPaused ? <PlayCircle size={16} /> : <PauseCircle size={16} />}
            {isPaused ? 'Resume Queue' : 'Pause Queue'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={isPaused || Boolean(inConsultation) || Boolean(calledToken) || !waitingList.length}
            onClick={() => callNextPatient(doctorId)}
          >
            <Volume2 size={16} /> Call Next Patient
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Today's Patients"
          value={docQueue.length}
          subtitle="Total tokens in today's session"
          icon={Users}
          accent="gold"
        />
        <StatCard
          title="Waiting Patients"
          value={waitingList.length}
          subtitle={isPaused ? 'Queue is paused' : 'Waiting in queue'}
          icon={Clock}
        />
        <StatCard
          title="Completed Consultations"
          value={completedList.length}
          subtitle="Completed today"
          icon={CheckCircle2}
          accent="gold"
        />
        <StatCard
          title="Avg. Consultation Duration"
          value={`${avgDuration} mins`}
          subtitle="Based on completed sessions"
          icon={UserCheck}
        />
      </div>

      {/* Current & Next Patient Cards */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <div className="card-navy flex flex-col justify-between" style={{ gap: '1rem' }}>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: 'var(--color-beige-warm)' }}>
                CURRENT PATIENT
              </span>
              {currentPatient && <StatusBadge status={currentPatient.status} />}
            </div>

            {currentPatient ? (
              <div className="mt-3">
                <div style={{ fontSize: '2rem', fontWeight: 800 }}>
                  {currentPatient.tokenNumber}
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, marginTop: '0.2rem' }}>
                  {currentPatient.patientName}
                </div>
                <div className="text-xs mt-2" style={{ color: 'var(--color-beige-warm)' }}>
                  Queue Time: {formatTime(currentPatient.createdAt)} • {currentPatient.visitType}
                </div>
                {currentPatient.isPriority && (
                  <span className="badge badge-gold mt-2">
                    <Flag size={11} /> Priority: {currentPatient.priorityReason}
                  </span>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <h3>No Active Patient</h3>
                <p className="text-sm mt-1">
                  Click "Call Next Patient" to invite the next waiting patient into the room.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {currentPatient?.status === TOKEN_STATUS.CALLED && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => startConsultation(currentPatient.id)}
              >
                <PlayCircle size={15} /> Start Consultation
              </button>
            )}
            {currentPatient?.status === TOKEN_STATUS.IN_CONSULTATION && (
              <button
                type="button"
                className="btn btn-success btn-sm"
                onClick={() => completeConsultation(currentPatient.id)}
              >
                <CheckCircle2 size={15} /> Complete Consultation
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ borderColor: 'rgba(255,255,255,0.25)', background: 'transparent', color: '#fff' }}
              onClick={() => navigate('/doctor/current-patient')}
            >
              Open Room View
            </button>
          </div>
        </div>

        <div className="card flex flex-col justify-between" style={{ gap: '1rem' }}>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate">NEXT PATIENT IN LINE</span>
              {nextPatient ? (
                <StatusBadge status={nextPatient.status} />
              ) : (
                <span className="badge badge-skipped">NONE</span>
              )}
            </div>

            {nextPatient ? (
              <div className="mt-3">
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-navy)' }}>
                  {nextPatient.tokenNumber}
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-navy)' }}>
                  {nextPatient.patientName}
                </div>
                <div className="text-xs text-slate mt-2">
                  Arrived: {formatTime(nextPatient.createdAt)} • {nextPatient.visitType}
                </div>
                {nextPatient.isPriority && (
                  <span className="badge badge-priority mt-2">
                    <Flag size={11} /> Priority: {nextPatient.priorityReason}
                  </span>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <h4>No Waiting Patients</h4>
                <p className="text-sm text-slate mt-1">
                  All scheduled and walk-in tokens in your queue have been served.
                </p>
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => navigate('/doctor/queue')}
            >
              Open Full Queue Controls
            </button>
          </div>
        </div>
      </div>

      {/* Queue Overview */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Today’s Queue Overview</h3>
            <p className="card-subtitle">Live waiting and active patients in your consultation queue</p>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {docQueue
            .filter((t) =>
              [TOKEN_STATUS.IN_CONSULTATION, TOKEN_STATUS.CALLED, TOKEN_STATUS.WAITING].includes(
                t.status
              )
            )
            .map((tok, idx) => (
              <div
                key={tok.id}
                className="card-beige flex items-center justify-between gap-3 flex-wrap"
                style={{ padding: '0.8rem 1rem' }}
              >
                <div className="flex items-center gap-3">
                  <span className="badge badge-gold">
                    {tok.status === TOKEN_STATUS.IN_CONSULTATION ? 'NOW' : formatOrdinal(idx + 1)}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-navy">
                      {tok.tokenNumber} — {tok.patientName}
                    </div>
                    <div className="text-xs text-slate">
                      {tok.visitType} • Joined {formatTime(tok.createdAt)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {tok.isPriority && (
                    <span className="badge badge-priority">
                      <Flag size={10} /> {tok.priorityReason}
                    </span>
                  )}
                  <StatusBadge status={tok.status} />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
