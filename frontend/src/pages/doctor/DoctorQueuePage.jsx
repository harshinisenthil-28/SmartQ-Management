import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  PauseCircle,
  PlayCircle,
  SkipForward,
  UserX,
  Volume2,
  XCircle,
} from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { TOKEN_STATUS } from '../../utils/constants';
import { formatOrdinal, formatTime, getTodayISO } from '../../utils/dateUtils';
import { getDoctorQueue, getTokenQueueMetrics } from '../../utils/queueUtils';

export default function DoctorQueuePage() {
  const { user } = useAuth();
  const {
    tokens,
    pausedDoctorIds,
    settings,
    callNextPatient,
    startConsultation,
    completeConsultation,
    transitionTokenStatus,
    togglePauseQueue,
  } = useHospital();

  const doctorId = user?.id || 'doc-1';
  const today = getTodayISO();
  const isPaused = pausedDoctorIds.includes(doctorId);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');
  const [confirmAction, setConfirmAction] = useState(null);

  const docQueue = useMemo(
    () => getDoctorQueue(tokens, doctorId, today),
    [tokens, doctorId, today]
  );

  const inConsultation = docQueue.find((t) => t.status === TOKEN_STATUS.IN_CONSULTATION) || null;
  const calledToken = docQueue.find((t) => t.status === TOKEN_STATUS.CALLED) || null;
  const waitingList = docQueue.filter((t) => t.status === TOKEN_STATUS.WAITING);

  const visibleRows = useMemo(() => {
    return docQueue
      .map((t) => ({
        ...t,
        queuePos: getTokenQueueMetrics(tokens, t, settings.defaultConsultationMinutes).position,
      }))
      .filter((t) => {
        if (statusFilter === 'ACTIVE') {
          return [
            TOKEN_STATUS.IN_CONSULTATION,
            TOKEN_STATUS.CALLED,
            TOKEN_STATUS.WAITING,
          ].includes(t.status);
        }
        if (statusFilter === 'ALL') return true;
        return t.status === statusFilter;
      })
      .filter((t) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          t.tokenNumber.toLowerCase().includes(q) ||
          t.patientName.toLowerCase().includes(q)
        );
      });
  }, [docQueue, tokens, settings.defaultConsultationMinutes, statusFilter, search]);

  const columns = [
    {
      key: 'tokenNumber',
      header: 'Token #',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-bold text-navy">{row.tokenNumber}</span>
          {row.isPriority && (
            <span className="badge badge-priority" title={row.priorityReason}>
              <Flag size={10} /> Priority
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'patientName',
      header: 'Patient Name',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-navy">{row.patientName}</div>
          {row.isPriority && row.priorityReason && (
            <div className="text-xs text-gold">{row.priorityReason}</div>
          )}
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Arrival Time',
      sortable: true,
      render: (row) => formatTime(row.createdAt),
    },
    { key: 'visitType', header: 'Appointment Type', sortable: true },
    {
      key: 'queuePos',
      header: 'Queue Position',
      render: (row) =>
        row.queuePos === 0
          ? 'In Room'
          : row.queuePos
          ? formatOrdinal(row.queuePos)
          : '—',
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1 flex-wrap">
          {row.status === TOKEN_STATUS.CALLED && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={Boolean(inConsultation)}
              onClick={() => startConsultation(row.id)}
            >
              <PlayCircle size={13} /> Start
            </button>
          )}
          {row.status === TOKEN_STATUS.IN_CONSULTATION && (
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => completeConsultation(row.id)}
            >
              <CheckCircle2 size={13} /> Complete
            </button>
          )}
          {row.status === TOKEN_STATUS.WAITING && !inConsultation && !calledToken && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => transitionTokenStatus(row.id, TOKEN_STATUS.CALLED)}
            >
              <Volume2 size={13} /> Call
            </button>
          )}
          {[TOKEN_STATUS.WAITING, TOKEN_STATUS.CALLED].includes(row.status) && (
            <>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setConfirmAction({
                    token: row,
                    nextStatus: TOKEN_STATUS.SKIPPED,
                    title: 'Skip Patient',
                    message: `Skip ${row.tokenNumber} (${row.patientName})?`,
                  })
                }
                title="Skip patient"
              >
                <SkipForward size={13} /> Skip
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() =>
                  setConfirmAction({
                    token: row,
                    nextStatus: TOKEN_STATUS.NO_SHOW,
                    title: 'Mark No-Show',
                    message: `Mark ${row.tokenNumber} (${row.patientName}) as NO SHOW?`,
                  })
                }
                title="Mark no show"
              >
                <UserX size={13} /> No Show
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() =>
                  setConfirmAction({
                    token: row,
                    nextStatus: TOKEN_STATUS.CANCELLED,
                    title: 'Cancel Token',
                    message: `Cancel token ${row.tokenNumber} for ${row.patientName}?`,
                  })
                }
                title="Cancel token"
              >
                <XCircle size={13} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Consultation Queue</h2>
          <p className="page-description">
            Manage patient flow: WAITING → CALLED → IN CONSULTATION → COMPLETED.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm ${isPaused ? 'btn-success' : 'btn-secondary'}`}
            onClick={() => togglePauseQueue(doctorId)}
          >
            {isPaused ? <PlayCircle size={15} /> : <PauseCircle size={15} />}
            {isPaused ? 'Resume Queue' : 'Pause Queue'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={isPaused || Boolean(inConsultation) || Boolean(calledToken) || !waitingList.length}
            onClick={() => callNextPatient(doctorId)}
          >
            <Volume2 size={15} /> Call Next Patient
          </button>
          {calledToken && !inConsultation && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => startConsultation(calledToken.id)}
            >
              <PlayCircle size={15} /> Start ({calledToken.tokenNumber})
            </button>
          )}
          {inConsultation && (
            <button
              type="button"
              className="btn btn-success btn-sm"
              onClick={() => completeConsultation(inConsultation.id)}
            >
              <CheckCircle2 size={15} /> Complete ({inConsultation.tokenNumber})
            </button>
          )}
        </div>
      </div>

      {isPaused && (
        <div className="demo-banner">
          <PauseCircle size={16} />
          <span>
            <strong>Queue Paused:</strong> New online/walk-in tokens are temporarily paused until you resume.
          </span>
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search token or patient name..."
            />
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ACTIVE">Active Queue Only</option>
              <option value="ALL">All Today's Tokens</option>
              {Object.values(TOKEN_STATUS).map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={visibleRows}
          rowClassName={(row) => (row.isPriority ? 'row-priority' : '')}
          emptyTitle="No patients in queue"
          emptyDescription="Tokens generated by patients or receptionists for your OPD will appear here."
        />
      </div>

      <ConfirmationDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction) {
            transitionTokenStatus(confirmAction.token.id, confirmAction.nextStatus);
          }
        }}
        title={confirmAction?.title || 'Confirm'}
        message={confirmAction?.message || ''}
        confirmText="Confirm"
      />
    </div>
  );
}
