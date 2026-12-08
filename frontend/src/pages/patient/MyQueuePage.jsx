import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Download,
  Flag,
  ListOrdered,
  Printer,
  RefreshCw,
  Stethoscope,
  Ticket,
  XCircle,
} from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import EmptyState from '../../components/common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { useTokenActions } from '../../hooks/useTokenActions';
import { TOKEN_STATUS } from '../../utils/constants';
import { formatOrdinal, formatTime } from '../../utils/dateUtils';
import { getDoctorQueue, getTokenQueueMetrics } from '../../utils/queueUtils';

export default function MyQueuePage() {
  const { user } = useAuth();
  const {
    tokens,
    settings,
    lastUpdated,
    transitionTokenStatus,
    refreshQueueTimestamp,
  } = useHospital();
  const { downloadToken, printToken } = useTokenActions();
  const navigate = useNavigate();
  const [cancelTarget, setCancelTarget] = useState(null);
  const [selectedTokenId, setSelectedTokenId] = useState(null);

  const activePatientTokens = useMemo(
    () =>
      tokens
        .filter(
          (t) =>
            t.patientId === user?.id &&
            [TOKEN_STATUS.IN_CONSULTATION, TOKEN_STATUS.CALLED, TOKEN_STATUS.WAITING].includes(
              t.status
            )
        )
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [tokens, user?.id]
  );

  const primaryToken =
    activePatientTokens.find((t) => t.id === selectedTokenId) ||
    activePatientTokens[0] ||
    null;

  const metrics = useMemo(
    () =>
      primaryToken
        ? getTokenQueueMetrics(tokens, primaryToken, settings.defaultConsultationMinutes)
        : null,
    [tokens, primaryToken, settings.defaultConsultationMinutes]
  );

  const doctorQueueList = useMemo(() => {
    if (!primaryToken) return [];
    return getDoctorQueue(tokens, primaryToken.doctorId, primaryToken.sessionDate).filter((t) =>
      [TOKEN_STATUS.IN_CONSULTATION, TOKEN_STATUS.CALLED, TOKEN_STATUS.WAITING].includes(t.status)
    );
  }, [tokens, primaryToken]);

  const progressPct = useMemo(() => {
    if (!primaryToken) return 0;
    if (
      primaryToken.status === TOKEN_STATUS.IN_CONSULTATION ||
      primaryToken.status === TOKEN_STATUS.COMPLETED
    ) {
      return 100;
    }
    if (primaryToken.status === TOKEN_STATUS.CALLED) return 90;
    const totalAheadAndSelf = Math.max(1, (metrics?.patientsAhead ?? 0) + 1);
    return Math.max(15, Math.round((1 / totalAheadAndSelf) * 100));
  }, [primaryToken, metrics?.patientsAhead]);

  if (!primaryToken) {
    return (
      <div className="flex flex-col gap-6">
        <div className="page-header">
          <div>
            <h2 className="page-title">My Live Queue</h2>
            <p className="page-description">Real-time tracking for your active OPD token.</p>
          </div>
        </div>

        <EmptyState
          icon={ListOrdered}
          title="No Active Token in Queue"
          description="You do not currently have an active waiting or consulting token."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/patient/generate-token')}
            >
              <Ticket size={16} /> Generate Token
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6" style={{ maxWidth: '980px', margin: '0 auto' }}>
      {/* Clean Page Header */}
      <div className="page-header no-print" style={{ marginBottom: '0.25rem' }}>
        <div>
          <h2 className="page-title">My Live Queue</h2>
          <p className="page-description">
            Last updated at <strong>{formatTime(lastUpdated)}</strong>
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={refreshQueueTimestamp}
          >
            <RefreshCw size={14} /> Refresh Status
          </button>
          {primaryToken.status === TOKEN_STATUS.WAITING && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setCancelTarget(primaryToken)}
            >
              <XCircle size={14} /> Cancel Token
            </button>
          )}
        </div>
      </div>

      {/* Multi-Token Switcher (only shown if patient holds 2+ active tokens) */}
      {activePatientTokens.length > 1 && (
        <div
          className="card-beige flex items-center justify-between flex-wrap gap-3 no-print"
          style={{ padding: '0.9rem 1.25rem' }}
        >
          <span className="text-xs font-bold text-navy">
            YOUR ACTIVE TOKENS ({activePatientTokens.length})
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {activePatientTokens.map((tok) => (
              <button
                key={tok.id}
                type="button"
                className={`btn btn-sm ${primaryToken?.id === tok.id ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setSelectedTokenId(tok.id)}
              >
                {tok.tokenNumber} • {tok.doctorName}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Single Clean Focal Card (No Duplicate Cards) */}
      <div className="card print-only-card" style={{ padding: '1.75rem' }}>
        {/* Doctor & Status Header */}
        <div
          className="flex items-center justify-between flex-wrap gap-3"
          style={{
            paddingBottom: '1.25rem',
            borderBottom: '1px solid var(--color-border-beige)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="stat-icon-wrap gold" style={{ width: '48px', height: '48px' }}>
              <Stethoscope size={22} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem' }}>{primaryToken.doctorName}</h3>
              <p className="text-sm text-slate">
                {primaryToken.departmentName} • {primaryToken.visitType || 'OPD'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {primaryToken.isPriority && (
              <span className="badge badge-priority">
                <Flag size={11} /> Priority
              </span>
            )}
            <StatusBadge status={primaryToken.status} />
          </div>
        </div>

        {/* 4 Spacious Key Numbers */}
        <div
          className="stats-grid"
          style={{
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem',
            marginTop: '1.35rem',
          }}
        >
          <div
            className="card-navy"
            style={{ padding: '1.15rem 1.25rem', borderRadius: 'var(--radius-md)' }}
          >
            <div className="text-xs" style={{ color: 'var(--color-beige-warm)' }}>
              YOUR TOKEN
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.2rem' }}>
              {primaryToken.tokenNumber}
            </div>
            <div className="text-xs" style={{ color: 'var(--color-beige-warm)', marginTop: '0.25rem' }}>
              {primaryToken.patientName}
            </div>
          </div>

          <div className="card-beige" style={{ padding: '1.15rem 1.25rem' }}>
            <div className="text-xs font-semibold text-slate">NOW SERVING</div>
            <div
              style={{
                fontSize: '1.85rem',
                fontWeight: 800,
                color: 'var(--color-navy)',
                marginTop: '0.2rem',
              }}
            >
              {metrics?.currentlyServing ? metrics.currentlyServing.tokenNumber : 'Ready'}
            </div>
            <div className="text-xs text-slate" style={{ marginTop: '0.25rem' }}>
              {metrics?.nextUp ? `Next: ${metrics.nextUp.tokenNumber}` : 'No one ahead'}
            </div>
          </div>

          <div className="card-beige" style={{ padding: '1.15rem 1.25rem' }}>
            <div className="text-xs font-semibold text-slate">QUEUE POSITION</div>
            <div
              style={{
                fontSize: '1.85rem',
                fontWeight: 800,
                color: 'var(--color-navy)',
                marginTop: '0.2rem',
              }}
            >
              {metrics?.position === 0
                ? 'In Room'
                : metrics?.position
                ? formatOrdinal(metrics.position)
                : '—'}
            </div>
            <div className="text-xs text-slate" style={{ marginTop: '0.25rem' }}>
              {metrics?.patientsAhead ?? 0} patient(s) ahead
            </div>
          </div>

          <div className="card-beige" style={{ padding: '1.15rem 1.25rem' }}>
            <div className="text-xs font-semibold text-slate">ESTIMATED WAIT</div>
            <div
              style={{
                fontSize: '1.85rem',
                fontWeight: 800,
                color: 'var(--color-navy)',
                marginTop: '0.2rem',
              }}
            >
              {primaryToken.status === TOKEN_STATUS.IN_CONSULTATION
                ? 'Now'
                : `${metrics?.estimatedWaitMinutes ?? 0} Mins`}
            </div>
            <div className="text-xs text-slate" style={{ marginTop: '0.25rem' }}>
              ~{settings.defaultConsultationMinutes} min/patient (Est.)
            </div>
          </div>
        </div>

        {/* Simple Progress Bar */}
        <div style={{ marginTop: '1.5rem' }}>
          <div className="flex items-center justify-between text-xs font-semibold text-navy mb-2">
            <span>Turn Progress</span>
            <span>{progressPct}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        {/* Clean Footer Actions */}
        <div
          className="flex items-center justify-between flex-wrap gap-3 mt-6 no-print"
          style={{ paddingTop: '1.1rem', borderTop: '1px solid var(--color-beige-light)' }}
        >
          <span className="text-xs text-slate flex items-center gap-1">
            <Clock size={14} /> Token issued at {formatTime(primaryToken.createdAt)}
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => downloadToken(primaryToken, metrics)}
            >
              <Download size={14} /> Download Token
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={printToken}>
              <Printer size={14} /> Print Token
            </button>
          </div>
        </div>
      </div>

      {/* Simple, Spacious Queue Lineup */}
      <div className="card no-print" style={{ padding: '1.5rem' }}>
        <div className="card-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h3 className="card-title">Live Queue Lineup</h3>
            <p className="card-subtitle">
              {doctorQueueList.length} active token(s) in {primaryToken.doctorName}’s queue
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {doctorQueueList.map((tok, index) => {
            const isSelf = tok.id === primaryToken.id;
            return (
              <div
                key={tok.id}
                className="flex items-center justify-between gap-3 flex-wrap"
                style={{
                  padding: '0.95rem 1.15rem',
                  borderRadius: 'var(--radius-md)',
                  border: isSelf
                    ? '2px solid var(--color-navy)'
                    : '1px solid var(--color-border-beige)',
                  backgroundColor: isSelf ? 'var(--color-beige-light)' : 'var(--color-white)',
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="badge badge-gold">
                    {tok.status === TOKEN_STATUS.IN_CONSULTATION
                      ? 'NOW'
                      : `#${index + 1}`}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-navy">
                      {tok.tokenNumber} {isSelf ? '— Your Token' : ''}
                    </div>
                    <div className="text-xs text-slate">
                      {isSelf ? tok.patientName : 'Waiting Patient'} • {tok.visitType}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {tok.isPriority && <span className="badge badge-priority">Priority</span>}
                  <StatusBadge status={tok.status} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            transitionTokenStatus(cancelTarget.id, TOKEN_STATUS.CANCELLED);
          }
        }}
        title="Cancel Queue Token"
        message={`Are you sure you want to cancel token ${cancelTarget?.tokenNumber}? You will lose your current queue position.`}
        confirmText="Yes, Cancel Token"
      />
    </div>
  );
}
