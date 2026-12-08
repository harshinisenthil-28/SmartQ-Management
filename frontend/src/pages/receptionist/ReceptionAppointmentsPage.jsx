import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Ticket } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useHospital } from '../../context/HospitalContext';
import { APPOINTMENT_STATUS, ROLES } from '../../utils/constants';
import { formatDate, getTodayISO } from '../../utils/dateUtils';

export default function ReceptionAppointmentsPage() {
  const navigate = useNavigate();
  const { appointments, departments, generateToken } = useHospital();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewApt, setViewApt] = useState(null);

  const today = getTodayISO();

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => (deptFilter === 'ALL' ? true : a.departmentId === deptFilter))
      .filter((a) => (statusFilter === 'ALL' ? true : a.status === statusFilter))
      .filter((a) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          a.id.toLowerCase().includes(q) ||
          a.patientName.toLowerCase().includes(q) ||
          a.doctorName.toLowerCase().includes(q)
        );
      });
  }, [appointments, deptFilter, statusFilter, search]);

  const handleIssueToken = async (apt) => {
    const res = await generateToken({
      patientId: apt.patientId,
      doctorId: apt.doctorId,
      visitType: 'Appointment',
      actorRole: ROLES.RECEPTIONIST,
      appointmentId: apt.id,
    });
    if (res.success) {
      navigate('/receptionist/queues');
    }
  };

  const columns = [
    { key: 'id', header: 'Appointment ID', sortable: true },
    { key: 'patientName', header: 'Patient', sortable: true },
    { key: 'doctorName', header: 'Doctor', sortable: true },
    { key: 'departmentName', header: 'Department', sortable: true },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      render: (row) => formatDate(row.date),
    },
    { key: 'timeSlot', header: 'Time' },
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setViewApt(row)}
          >
            <Eye size={13} /> View
          </button>
          {row.status === APPOINTMENT_STATUS.CONFIRMED && row.date === today && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleIssueToken(row)}
            >
              <Ticket size={13} /> Check-in
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Appointments</h2>
          <p className="page-description">
            Track scheduled consultations and check patients into doctor queues upon arrival.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search appointment ID, patient, or doctor..."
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
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {Object.values(APPOINTMENT_STATUS).map((st) => (
                <option key={st} value={st}>
                  {st.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal
        isOpen={Boolean(viewApt)}
        onClose={() => setViewApt(null)}
        title={`Appointment — ${viewApt?.id || ''}`}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewApt(null)}>
            Close
          </button>
        }
      >
        {viewApt && (
          <div className="card-beige grid-2" style={{ gap: '1rem' }}>
            <div>
              <div className="text-xs text-slate">Patient</div>
              <div className="text-sm font-bold text-navy">{viewApt.patientName}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Status</div>
              <StatusBadge status={viewApt.status} />
            </div>
            <div>
              <div className="text-xs text-slate">Doctor</div>
              <div className="text-sm font-bold text-navy">{viewApt.doctorName}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Department</div>
              <div className="text-sm font-bold text-navy">{viewApt.departmentName}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Date & Slot</div>
              <div className="text-sm font-bold text-navy">
                {formatDate(viewApt.date)} • {viewApt.timeSlot}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate">Visit Reason</div>
              <div className="text-sm text-navy">{viewApt.reason}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
