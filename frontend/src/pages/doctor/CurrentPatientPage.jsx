import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Flag, PlayCircle, UserCheck, Volume2 } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { TOKEN_STATUS } from '../../utils/constants';
import { formatTime, getTodayISO } from '../../utils/dateUtils';
import { getDoctorQueue } from '../../utils/queueUtils';

export default function CurrentPatientPage() {
  const { user } = useAuth();
  const {
    tokens,
    callNextPatient,
    startConsultation,
    completeConsultation,
  } = useHospital();
  const navigate = useNavigate();

  const doctorId = user?.id || 'doc-1';
  const today = getTodayISO();

  const docQueue = useMemo(
    () => getDoctorQueue(tokens, doctorId, today),
    [tokens, doctorId, today]
  );

  const currentToken =
    docQueue.find((t) => t.status === TOKEN_STATUS.IN_CONSULTATION) ||
    docQueue.find((t) => t.status === TOKEN_STATUS.CALLED) ||
    null;

  const waitingCount = docQueue.filter((t) => t.status === TOKEN_STATUS.WAITING).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Current Patient Consultation</h2>
          <p className="page-description">
            Manage active consultation session status. Queue updates reflect across all portals.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => navigate('/doctor/queue')}
        >
          Back to Full Queue
        </button>
      </div>

      {!currentToken ? (
        <EmptyState
          icon={UserCheck}
          title="Consultation Room Is Ready"
          description={
            waitingCount > 0
              ? `You have ${waitingCount} patient(s) waiting in your queue.`
              : 'There are currently no waiting patients.'
          }
          action={
            waitingCount > 0 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => callNextPatient(doctorId)}
              >
                <Volume2 size={16} /> Call Next Patient
              </button>
            ) : null
          }
        />
      ) : (
        <div className="card" style={{ maxWidth: '760px' }}>
          <div className="flex items-center justify-between flex-wrap gap-3 pb-4" style={{ borderBottom: '1px solid var(--color-border-beige)', paddingBottom: '1rem' }}>
            <div>
              <div className="text-xs font-bold text-slate">ACTIVE TOKEN</div>
              <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-navy)' }}>
                {currentToken.tokenNumber}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {currentToken.isPriority && (
                <span className="badge badge-priority">
                  <Flag size={11} /> Priority: {currentToken.priorityReason}
                </span>
              )}
              <StatusBadge status={currentToken.status} />
            </div>
          </div>

          <div className="card-beige grid-2 mt-4" style={{ gap: '1.1rem' }}>
            <div>
              <div className="text-xs text-slate">Patient Name</div>
              <div className="text-sm font-bold text-navy">{currentToken.patientName}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Department</div>
              <div className="text-sm font-bold text-navy">{currentToken.departmentName}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Arrival Time</div>
              <div className="text-sm font-bold text-navy flex items-center gap-1">
                <Clock size={14} /> {formatTime(currentToken.createdAt)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate">Consultation Start Time</div>
              <div className="text-sm font-bold text-navy">
                {currentToken.consultationStartTime
                  ? formatTime(currentToken.consultationStartTime)
                  : 'Not started yet'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap mt-6">
            {currentToken.status === TOKEN_STATUS.CALLED && (
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => startConsultation(currentToken.id)}
              >
                <PlayCircle size={18} /> Start Consultation
              </button>
            )}
            {currentToken.status === TOKEN_STATUS.IN_CONSULTATION && (
              <button
                type="button"
                className="btn btn-success btn-lg"
                onClick={() => completeConsultation(currentToken.id)}
              >
                <CheckCircle2 size={18} /> Complete Consultation
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
