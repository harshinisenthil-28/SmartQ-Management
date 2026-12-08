import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  RotateCcw,
  Ticket,
  User,
  XCircle,
} from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import TokenCard from '../../components/queue/TokenCard';
import FormInput from '../../components/forms/FormInput';
import StatCard from '../../components/dashboard/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { useTokenActions } from '../../hooks/useTokenActions';
import { TOKEN_STATUS } from '../../utils/constants';
import { formatOrdinal, formatTime, getTodayISO } from '../../utils/dateUtils';
import { getTokenQueueMetrics, sortWaitingQueue } from '../../utils/queueUtils';

const QUICK_TABS = [
  { key: 'ACTIVE', label: 'Active Queue' },
  { key: TOKEN_STATUS.WAITING, label: 'Waiting Only' },
  { key: TOKEN_STATUS.IN_CONSULTATION, label: 'In Consultation' },
  { key: TOKEN_STATUS.COMPLETED, label: 'Completed' },
  { key: 'ALL', label: 'All Tokens' },
];

export default function ManageQueuesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    tokens,
    departments,
    doctors,
    patients,
    settings,
    transitionTokenStatus,
    setTokenPriority,
  } = useHospital();
  const { downloadToken, printToken } = useTokenActions();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [docFilter, setDocFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ACTIVE');

  const [viewToken, setViewToken] = useState(null);
  const [viewPatient, setViewPatient] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [priorityTarget, setPriorityTarget] = useState(null);
  const [priorityReason, setPriorityReason] = useState('');

  const today = getTodayISO();

  const filteredDoctors = useMemo(
    () =>
      deptFilter === 'ALL'
        ? doctors
        : doctors.filter((d) => d.departmentId === deptFilter),
    [doctors, deptFilter]
  );

  // Summary counts for today's queue
  const summaryCounts = useMemo(() => {
    const todayTokens = tokens.filter((t) => t.sessionDate === today);
    return {
      inConsultation: todayTokens.filter(
        (t) =>
          t.status === TOKEN_STATUS.IN_CONSULTATION || t.status === TOKEN_STATUS.CALLED
      ).length,
      waiting: todayTokens.filter((t) => t.status === TOKEN_STATUS.WAITING).length,
      priority: todayTokens.filter(
        (t) =>
          t.isPriority &&
          [TOKEN_STATUS.WAITING, TOKEN_STATUS.CALLED, TOKEN_STATUS.IN_CONSULTATION].includes(
            t.status
          )
      ).length,
      completed: todayTokens.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length,
    };
  }, [tokens, today]);

  const enrichedTokens = useMemo(() => {
    const ordered = sortWaitingQueue(tokens);
    return ordered
      .map((t) => {
        const metrics = getTokenQueueMetrics(
          tokens,
          t,
          settings.defaultConsultationMinutes
        );
        return {
          ...t,
          queuePosition: metrics.position,
          estimatedWaitMinutes: metrics.estimatedWaitMinutes,
        };
      })
      .filter((t) => (deptFilter === 'ALL' ? true : t.departmentId === deptFilter))
      .filter((t) => (docFilter === 'ALL' ? true : t.doctorId === docFilter))
      .filter((t) => {
        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'ACTIVE') {
          return [
            TOKEN_STATUS.IN_CONSULTATION,
            TOKEN_STATUS.CALLED,
            TOKEN_STATUS.WAITING,
          ].includes(t.status);
        }
        return t.status === statusFilter;
      })
      .filter((t) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          t.tokenNumber.toLowerCase().includes(q) ||
          t.patientName.toLowerCase().includes(q) ||
          t.doctorName.toLowerCase().includes(q) ||
          t.departmentName.toLowerCase().includes(q)
        );
      });
  }, [tokens, settings.defaultConsultationMinutes, deptFilter, docFilter, statusFilter, search]);

  const hasCustomFilters =
    search.trim() !== '' ||
    deptFilter !== 'ALL' ||
    docFilter !== 'ALL' ||
    statusFilter !== 'ACTIVE';

  const resetFilters = () => {
    setSearch('');
    setDeptFilter('ALL');
    setDocFilter('ALL');
    setStatusFilter('ACTIVE');
  };

  const handleOpenPriorityModal = (tok) => {
    setPriorityTarget(tok);
    setPriorityReason(tok.priorityReason || 'Senior Citizen Assistance');
  };

  const columns = [
    {
      key: 'tokenNumber',
      header: 'Token',
      sortable: true,
      cellStyle: { whiteSpace: 'nowrap' },
      render: (row) => (
        <div>
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-bold text-navy" style={{ fontSize: '0.96rem' }}>
              {row.tokenNumber}
            </span>
            {row.isPriority && (
              <span className="badge badge-priority" title={row.priorityReason}>
                <Flag size={10} /> Priority
              </span>
            )}
          </div>
          <div className="text-xs text-slate mt-1">{row.visitType || 'OPD'}</div>
        </div>
      ),
    },
    {
      key: 'patientName',
      header: 'Patient',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-navy">{row.patientName}</div>
          <div className="text-xs text-slate">Arrived {formatTime(row.createdAt)}</div>
        </div>
      ),
    },
    {
      key: 'doctorName',
      header: 'Doctor & Dept',
      sortable: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-navy">{row.doctorName}</div>
          <div className="text-xs text-slate">{row.departmentName}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status & Turn',
      sortable: true,
      render: (row) => (
        <div>
          <StatusBadge status={row.status} />
          <div className="text-xs text-slate mt-1">
            {row.queuePosition === 0 ? (
              <span className="font-semibold text-success">In Consultation Room</span>
            ) : row.queuePosition ? (
              <>
                <strong className="text-navy">{formatOrdinal(row.queuePosition)}</strong> • ~
                {row.estimatedWaitMinutes}m wait
              </>
            ) : (
              '—'
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => {
        const canModify = [TOKEN_STATUS.WAITING, TOKEN_STATUS.CALLED].includes(row.status);
        return (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, auto)',
              gap: '0.35rem',
              justifyContent: 'start',
            }}
          >
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ padding: '0.32rem 0.55rem', fontSize: '0.76rem' }}
              onClick={() => setViewToken(row)}
              title="View token slip"
            >
              <Eye size={12} /> Slip
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ padding: '0.32rem 0.55rem', fontSize: '0.76rem' }}
              onClick={() => {
                const pat = patients.find((p) => p.id === row.patientId);
                setViewPatient(pat || { name: row.patientName, patientCode: row.patientId });
              }}
              title="View patient details"
            >
              <User size={12} /> Patient
            </button>
            {canModify && (
              <>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  style={{ padding: '0.32rem 0.55rem', fontSize: '0.76rem' }}
                  onClick={() => handleOpenPriorityModal(row)}
                  title="Assign or edit priority"
                >
                  <Flag size={12} /> {row.isPriority ? 'Edit' : 'Priority'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ padding: '0.32rem 0.55rem', fontSize: '0.76rem' }}
                  onClick={() => setCancelTarget(row)}
                  title="Cancel token"
                >
                  <XCircle size={12} /> Cancel
                </button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Manage Queues</h2>
          <p className="page-description">
            Monitor active OPD tokens, assign controlled priority, or cancel tokens in real time.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/receptionist/generate-token')}
        >
          <Ticket size={16} /> Issue Walk-in Token
        </button>
      </div>

      {/* Live Queue Snapshot */}
      <div
        className="stats-grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))' }}
      >
        <StatCard
          title="In Room / Called"
          value={summaryCounts.inConsultation}
          subtitle="Currently with doctors"
          icon={Activity}
          accent="gold"
        />
        <StatCard
          title="Waiting in Queue"
          value={summaryCounts.waiting}
          subtitle="Active waiting tokens"
          icon={Clock}
        />
        <StatCard
          title="Priority Active"
          value={summaryCounts.priority}
          subtitle="Flagged priority cases"
          icon={Flag}
          accent="gold"
        />
        <StatCard
          title="Completed Today"
          value={summaryCounts.completed}
          subtitle="Consultations finished"
          icon={CheckCircle2}
        />
      </div>

      <div className="card">
        {/* Quick Status Tabs */}
        <div
          className="flex items-center justify-between flex-wrap gap-3 pb-4 mb-4"
          style={{ borderBottom: '1px solid var(--color-beige-light)', paddingBottom: '1rem' }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            {QUICK_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`btn btn-sm ${
                  statusFilter === tab.key ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {hasCustomFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
              <RotateCcw size={13} /> Reset Filters
            </button>
          )}
        </div>

        {/* Search & Department/Doctor Filters */}
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search token #, patient, doctor, or department..."
            />
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '185px' }}
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setDocFilter('ALL');
              }}
              aria-label="Filter by department"
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '195px' }}
              value={docFilter}
              onChange={(e) => setDocFilter(e.target.value)}
              aria-label="Filter by doctor"
            >
              <option value="ALL">All Doctors</option>
              {filteredDoctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={enrichedTokens}
          rowClassName={(row) => (row.isPriority ? 'row-priority' : '')}
          emptyTitle="No tokens in this view"
          emptyDescription="Try switching tabs or resetting department and doctor filters."
          emptyAction={
            hasCustomFilters ? (
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
                Show Active Queue
              </button>
            ) : null
          }
        />
      </div>

      {/* View Token Modal */}
      <Modal
        isOpen={Boolean(viewToken)}
        onClose={() => setViewToken(null)}
        title={`Token Slip — ${viewToken?.tokenNumber || ''}`}
      >
        {viewToken && (
          <TokenCard
            token={viewToken}
            position={viewToken.queuePosition}
            estimatedWaitMinutes={viewToken.estimatedWaitMinutes}
            onPrint={printToken}
            onDownload={(tok) =>
              downloadToken(tok, {
                position: viewToken.queuePosition,
                estimatedWaitMinutes: viewToken.estimatedWaitMinutes,
              })
            }
          />
        )}
      </Modal>

      {/* View Patient Details Modal */}
      <Modal
        isOpen={Boolean(viewPatient)}
        onClose={() => setViewPatient(null)}
        title="Patient Record Details"
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewPatient(null)}>
            Close
          </button>
        }
      >
        {viewPatient && (
          <div className="card-beige grid-2" style={{ gap: '1rem' }}>
            <div>
              <div className="text-xs text-slate">Patient ID</div>
              <div className="text-sm font-bold text-navy">{viewPatient.patientCode || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Full Name</div>
              <div className="text-sm font-bold text-navy">{viewPatient.name}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Phone</div>
              <div className="text-sm font-bold text-navy">{viewPatient.phone || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Email</div>
              <div className="text-sm font-bold text-navy">{viewPatient.email || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Gender</div>
              <div className="text-sm font-bold text-navy">{viewPatient.gender || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Date of Birth</div>
              <div className="text-sm font-bold text-navy">{viewPatient.dob || '—'}</div>
            </div>
          </div>
        )}
      </Modal>

      {/* Controlled Priority Modal */}
      <Modal
        isOpen={Boolean(priorityTarget)}
        onClose={() => setPriorityTarget(null)}
        title={`Controlled Priority — ${priorityTarget?.tokenNumber || ''}`}
        footer={
          <>
            {priorityTarget?.isPriority && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setTokenPriority(priorityTarget.id, false, '', user?.role);
                  setPriorityTarget(null);
                }}
              >
                Remove Priority
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setTokenPriority(priorityTarget.id, true, priorityReason, user?.role);
                setPriorityTarget(null);
              }}
            >
              Save Priority Status
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <p className="text-sm text-slate">
            Authorized Reception/Admin staff can elevate{' '}
            <strong>{priorityTarget?.patientName}</strong> ahead of standard waiting tokens while
            keeping normal ordering stable.
          </p>
          <FormInput
            label="Priority Reason"
            name="priorityReason"
            value={priorityReason}
            onChange={(e) => setPriorityReason(e.target.value)}
            placeholder="e.g. Senior Citizen, Differently Abled, Urgent Follow-up"
            required
          />
        </div>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            transitionTokenStatus(cancelTarget.id, TOKEN_STATUS.CANCELLED);
          }
        }}
        title="Cancel Token"
        message={`Cancel token ${cancelTarget?.tokenNumber} for ${cancelTarget?.patientName}?`}
        confirmText="Cancel Token"
      />
    </div>
  );
}
