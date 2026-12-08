import { useMemo, useState } from 'react';
import { Eye, Flag, PauseCircle, PlayCircle } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { DOCTOR_AVAILABILITY, TOKEN_STATUS } from '../../utils/constants';
import { getTodayISO } from '../../utils/dateUtils';
import { getDoctorQueue } from '../../utils/queueUtils';

export default function QueueMonitoringPage() {
  const { user } = useAuth();
  const {
    doctors,
    departments,
    tokens,
    pausedDoctorIds,
    togglePauseQueue,
    setTokenPriority,
  } = useHospital();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [selectedDoctorQueue, setSelectedDoctorQueue] = useState(null);
  const today = getTodayISO();

  const queueRows = useMemo(() => {
    return doctors
      .filter((d) => d.isActive)
      .filter((d) => (deptFilter === 'ALL' ? true : d.departmentId === deptFilter))
      .filter((d) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) || d.departmentName.toLowerCase().includes(q)
        );
      })
      .map((doc) => {
        const docQueue = getDoctorQueue(tokens, doc.id, today);
        const currentTok =
          docQueue.find((t) => t.status === TOKEN_STATUS.IN_CONSULTATION) ||
          docQueue.find((t) => t.status === TOKEN_STATUS.CALLED) ||
          null;
        const waitingCount = docQueue.filter((t) => t.status === TOKEN_STATUS.WAITING).length;
        const completedCount = docQueue.filter((t) => t.status === TOKEN_STATUS.COMPLETED).length;
        const isPaused = pausedDoctorIds.includes(doc.id);
        const queueStatus = isPaused
          ? 'PAUSED'
          : doc.availabilityStatus === DOCTOR_AVAILABILITY.UNAVAILABLE
          ? 'UNAVAILABLE'
          : 'ACTIVE';

        return {
          id: doc.id,
          departmentName: doc.departmentName,
          doctorName: doc.name,
          currentToken: currentTok ? `${currentTok.tokenNumber} (${currentTok.patientName})` : 'Idle',
          waitingCount,
          completedCount,
          queueStatus,
          isPaused,
          docQueue,
        };
      });
  }, [doctors, tokens, pausedDoctorIds, today, deptFilter, search]);

  const activeModalDoc = useMemo(
    () => queueRows.find((r) => r.id === selectedDoctorQueue) || null,
    [queueRows, selectedDoctorQueue]
  );

  const columns = [
    { key: 'departmentName', header: 'Department', sortable: true },
    { key: 'doctorName', header: 'Doctor', sortable: true },
    { key: 'currentToken', header: 'Current Token' },
    { key: 'waitingCount', header: 'Waiting Count', sortable: true },
    { key: 'completedCount', header: 'Completed Count', sortable: true },
    {
      key: 'queueStatus',
      header: 'Queue Status',
      render: (row) => <StatusBadge status={row.queueStatus} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setSelectedDoctorQueue(row.id)}
          >
            <Eye size={13} /> Inspect
          </button>
          <button
            type="button"
            className={`btn btn-sm ${row.isPaused ? 'btn-success' : 'btn-secondary'}`}
            onClick={() => togglePauseQueue(row.id)}
          >
            {row.isPaused ? <PlayCircle size={13} /> : <PauseCircle size={13} />}
            {row.isPaused ? 'Resume' : 'Pause'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Live Queue Monitoring</h2>
          <p className="page-description">
            Monitor all active doctor-wise queues, pause/resume counters, and inspect waiting tokens.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search doctor or department..."
            />
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DataTable columns={columns} data={queueRows} />
      </div>

      <Modal
        isOpen={Boolean(activeModalDoc)}
        onClose={() => setSelectedDoctorQueue(null)}
        title={`Queue Details — ${activeModalDoc?.doctorName || ''}`}
        size="lg"
        footer={
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setSelectedDoctorQueue(null)}
          >
            Close
          </button>
        }
      >
        {activeModalDoc && (
          <div className="flex flex-col gap-3">
            {activeModalDoc.docQueue.length === 0 ? (
              <p className="text-sm text-slate">No tokens in today’s queue for this doctor.</p>
            ) : (
              activeModalDoc.docQueue.map((tok) => (
                <div
                  key={tok.id}
                  className="card-beige flex items-center justify-between gap-2 flex-wrap"
                  style={{ padding: '0.75rem 1rem' }}
                >
                  <div>
                    <div className="text-sm font-bold text-navy">
                      {tok.tokenNumber} — {tok.patientName}
                    </div>
                    <div className="text-xs text-slate">
                      {tok.visitType} {tok.isPriority ? `• Priority: ${tok.priorityReason}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {tok.status === TOKEN_STATUS.WAITING && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          setTokenPriority(
                            tok.id,
                            !tok.isPriority,
                            tok.isPriority ? '' : 'Admin Priority Override',
                            user?.role
                          )
                        }
                      >
                        <Flag size={12} /> {tok.isPriority ? 'Unflag' : 'Flag Priority'}
                      </button>
                    )}
                    <StatusBadge status={tok.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
