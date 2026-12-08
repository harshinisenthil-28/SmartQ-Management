import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import Modal from '../../components/common/Modal';
import { useHospital } from '../../context/HospitalContext';
import { formatDate } from '../../utils/dateUtils';

export default function AdminPatientsPage() {
  const { patients, tokens, appointments } = useHospital();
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
          p.email.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q)
        );
      });
  }, [patients, genderFilter, search]);

  const columns = [
    { key: 'patientCode', header: 'Patient ID', sortable: true, cellStyle: { whiteSpace: 'nowrap' } },
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'phone', header: 'Phone', cellStyle: { whiteSpace: 'nowrap' } },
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
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setViewPatient(row)}>
          <Eye size={13} /> View
        </button>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Patient Management</h2>
          <p className="page-description">View registered patients across all hospital departments.</p>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search patient ID, name, email, or phone..."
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
        title={`Patient Summary — ${viewPatient?.patientCode || ''}`}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewPatient(null)}>
            Close
          </button>
        }
      >
        {viewPatient && (
          <div className="flex flex-col gap-4">
            <div className="card-beige grid-2" style={{ gap: '1rem' }}>
              <div>
                <div className="text-xs text-slate">Full Name</div>
                <div className="text-sm font-bold text-navy">{viewPatient.name}</div>
              </div>
              <div>
                <div className="text-xs text-slate">Gender / DOB</div>
                <div className="text-sm font-bold text-navy">
                  {viewPatient.gender} • {formatDate(viewPatient.dob)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate">Email</div>
                <div className="text-sm font-bold text-navy">{viewPatient.email}</div>
              </div>
              <div>
                <div className="text-xs text-slate">Phone</div>
                <div className="text-sm font-bold text-navy">{viewPatient.phone}</div>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm font-semibold text-navy">
              <span>Total Tokens: {tokens.filter((t) => t.patientId === viewPatient.id).length}</span>
              <span>
                Total Appointments: {appointments.filter((a) => a.patientId === viewPatient.id).length}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
