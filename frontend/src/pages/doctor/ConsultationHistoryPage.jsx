import { useMemo, useState } from 'react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { TOKEN_STATUS } from '../../utils/constants';
import { calculateDurationMinutes, formatDate, formatTime } from '../../utils/dateUtils';

export default function ConsultationHistoryPage() {
  const { user } = useAuth();
  const { tokens } = useHospital();
  const [search, setSearch] = useState('');

  const doctorId = user?.id || 'doc-1';

  const historyRows = useMemo(() => {
    return tokens
      .filter(
        (t) =>
          t.doctorId === doctorId &&
          [TOKEN_STATUS.COMPLETED, TOKEN_STATUS.NO_SHOW, TOKEN_STATUS.CANCELLED].includes(t.status)
      )
      .map((t) => {
        const duration = calculateDurationMinutes(
          t.consultationStartTime,
          t.consultationEndTime
        );
        return {
          ...t,
          durationLabel: duration ? `${duration} mins` : '—',
        };
      })
      .filter((t) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          t.tokenNumber.toLowerCase().includes(q) ||
          t.patientName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [tokens, doctorId, search]);

  const columns = [
    { key: 'tokenNumber', header: 'Token', sortable: true },
    { key: 'patientName', header: 'Patient Name', sortable: true },
    {
      key: 'sessionDate',
      header: 'Consultation Date',
      sortable: true,
      render: (row) => formatDate(row.sessionDate),
    },
    {
      key: 'consultationStartTime',
      header: 'Start Time',
      render: (row) => formatTime(row.consultationStartTime),
    },
    {
      key: 'consultationEndTime',
      header: 'End Time',
      render: (row) => formatTime(row.consultationEndTime),
    },
    { key: 'durationLabel', header: 'Duration' },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Consultation History</h2>
          <p className="page-description">
            Review completed and past consultation sessions for {user?.name}.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by token or patient name..."
          />
        </div>

        <DataTable
          columns={columns}
          data={historyRows}
          emptyTitle="No consultation history yet"
        />
      </div>
    </div>
  );
}
