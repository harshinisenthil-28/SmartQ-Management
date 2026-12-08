import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Ticket, UserPlus } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Modal from '../../components/common/Modal';
import { useHospital } from '../../context/HospitalContext';
import { formatDate } from '../../utils/dateUtils';

export default function PatientRecordsPage() {
  const navigate = useNavigate();
  const { patients } = useHospital();

  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('ALL');
  const [viewPatient, setViewPatient] = useState(null);

  const filtered = useMemo(() => {
    return patients
      .filter((p) => (genderFilter === 'ALL' ? true : p.gender === genderFilter))
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.patientCode.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
        );
      });
  }, [patients, genderFilter, search]);

  const columns = [
    { key: 'patientCode', header: 'Patient ID', sortable: true, cellStyle: { whiteSpace: 'nowrap' } },
    { key: 'name', header: 'Name', sortable: true },
    { key: 'phone', header: 'Phone', cellStyle: { whiteSpace: 'nowrap' } },
    { key: 'email', header: 'Email', sortable: true },
    {
      key: 'registrationDate',
      header: 'Reg. Date',
      sortable: true,
      cellStyle: { whiteSpace: 'nowrap' },
      render: (row) => formatDate(row.registrationDate),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setViewPatient(row)}
          >
            <Eye size={13} /> View
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() =>
              navigate('/receptionist/generate-token', {
                state: { patientId: row.id },
              })
            }
          >
            <Ticket size={13} /> Token
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Patient Records</h2>
          <p className="page-description">
            Search and inspect all registered patients across the hospital.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate('/receptionist/register-patient')}
        >
          <UserPlus size={16} /> Register New Patient
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search patient ID, name, phone, or email..."
            />
            <select
              className="form-select"
              style={{ width: 'auto' }}
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
            >
              <option value="ALL">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal
        isOpen={Boolean(viewPatient)}
        onClose={() => setViewPatient(null)}
        title={`Patient Profile — ${viewPatient?.patientCode || ''}`}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewPatient(null)}>
            Close
          </button>
        }
      >
        {viewPatient && (
          <div className="card-beige grid-2" style={{ gap: '1rem' }}>
            <div>
              <div className="text-xs text-slate">Full Name</div>
              <div className="text-sm font-bold text-navy">{viewPatient.name}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Patient ID</div>
              <div className="text-sm font-bold text-navy">{viewPatient.patientCode}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Phone</div>
              <div className="text-sm font-bold text-navy">{viewPatient.phone}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Email</div>
              <div className="text-sm font-bold text-navy">{viewPatient.email}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Gender</div>
              <div className="text-sm font-bold text-navy">{viewPatient.gender}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Date of Birth</div>
              <div className="text-sm font-bold text-navy">{formatDate(viewPatient.dob)}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
