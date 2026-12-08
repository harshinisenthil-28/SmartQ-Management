import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, Eye, Ticket, XCircle } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { APPOINTMENT_STATUS, ROLES } from '../../utils/constants';
import { formatDate, getTodayISO } from '../../utils/dateUtils';

export default function MyAppointmentsPage() {
  const { user } = useAuth();
  const { appointments, cancelAppointment, generateToken } = useHospital();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewApt, setViewApt] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const patientAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.patientId === user?.id)
      .filter((a) => (statusFilter === 'ALL' ? true : a.status === statusFilter))
      .filter((a) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          a.id.toLowerCase().includes(q) ||
          a.doctorName.toLowerCase().includes(q) ||
          a.departmentName.toLowerCase().includes(q)
        );
      });
  }, [appointments, user?.id, statusFilter, search]);

  const today = getTodayISO();

  const handleCheckInToken = async (apt) => {
    const res = await generateToken({
      patientId: user.id,
      doctorId: apt.doctorId,
      visitType: 'Appointment',
      actorRole: ROLES.PATIENT,
      appointmentId: apt.id,
    });
    if (res.success) {
      navigate('/patient/queue');
    }
  };

  const columns = [
    { key: 'id', header: 'Appointment ID', sortable: true },
    { key: 'departmentName', header: 'Department', sortable: true },
    { key: 'doctorName', header: 'Doctor', sortable: true },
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
            <Eye size={14} /> View
          </button>
          {row.status === APPOINTMENT_STATUS.CONFIRMED && row.date === today && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleCheckInToken(row)}
            >
              <Ticket size={14} /> Get Token
            </button>
          )}
          {row.status === APPOINTMENT_STATUS.CONFIRMED && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setCancelTarget(row)}
            >
              <XCircle size={14} /> Cancel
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
          <h2 className="page-title">My Appointments</h2>
          <p className="page-description">View, search, check in, or cancel your booked consultations.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/patient/book-appointment')}
        >
          <CalendarPlus size={16} /> Book New Appointment
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search by ID, doctor, or department..."
            />
            <select
              className="form-select"
              style={{ width: 'auto', minWidth: '180px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value={APPOINTMENT_STATUS.CONFIRMED}>Confirmed</option>
              <option value={APPOINTMENT_STATUS.CHECKED_IN}>Checked In</option>
              <option value={APPOINTMENT_STATUS.COMPLETED}>Completed</option>
              <option value={APPOINTMENT_STATUS.CANCELLED}>Cancelled</option>
            </select>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={patientAppointments}
          emptyTitle="No appointments found"
          emptyDescription="Book a consultation to see your scheduled appointments here."
        />
      </div>

      <Modal
        isOpen={Boolean(viewApt)}
        onClose={() => setViewApt(null)}
        title={`Appointment Details — ${viewApt?.id || ''}`}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewApt(null)}>
            Close
          </button>
        }
      >
        {viewApt && (
          <div className="card-beige grid-2" style={{ gap: '1rem' }}>
            <div>
              <div className="text-xs text-slate">Appointment ID</div>
              <div className="text-sm font-bold text-navy">{viewApt.id}</div>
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
              <div className="text-xs text-slate">Date</div>
              <div className="text-sm font-bold text-navy">{formatDate(viewApt.date)}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Time Slot</div>
              <div className="text-sm font-bold text-navy">{viewApt.timeSlot}</div>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <div className="text-xs text-slate">Reason / Notes</div>
              <div className="text-sm text-navy">{viewApt.reason || 'OPD Consultation'}</div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) cancelAppointment(cancelTarget.id);
        }}
        title="Cancel Appointment"
        message={`Cancel appointment ${cancelTarget?.id} with ${cancelTarget?.doctorName}?`}
        confirmText="Cancel Appointment"
      />
    </div>
  );
}
