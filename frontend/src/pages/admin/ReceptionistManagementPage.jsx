import { useMemo, useState } from 'react';
import { Edit, Eye, Plus, Power } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import FormInput from '../../components/forms/FormInput';
import { useHospital } from '../../context/HospitalContext';

const EMPTY_REC = {
  name: '',
  email: '',
  phone: '',
  desk: 'Main OPD Counter 1',
  shift: 'Morning (08:00 AM – 04:00 PM)',
};

export default function ReceptionistManagementPage() {
  const { receptionists, addReceptionist, updateReceptionist } = useHospital();

  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRec, setEditingRec] = useState(null);
  const [viewRec, setViewRec] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_REC);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    if (!search.trim()) return receptionists;
    const q = search.toLowerCase();
    return receptionists.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.employeeId.toLowerCase().includes(q) ||
        r.desk.toLowerCase().includes(q)
    );
  }, [receptionists, search]);

  const openAdd = () => {
    setEditingRec(null);
    setForm(EMPTY_REC);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (rec) => {
    setEditingRec(rec);
    setForm({
      name: rec.name,
      email: rec.email,
      phone: rec.phone,
      desk: rec.desk,
      shift: rec.shift,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone is required.';
    if (!form.desk.trim()) nextErrors.desk = 'Desk assignment is required.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    if (editingRec) {
      updateReceptionist(editingRec.id, form);
    } else {
      addReceptionist(form);
    }
    setFormOpen(false);
  };

  const columns = [
    { key: 'employeeId', header: 'Staff ID', sortable: true },
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email' },
    { key: 'phone', header: 'Phone' },
    { key: 'desk', header: 'Assigned Desk', sortable: true },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => <StatusBadge status={row.isActive ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setViewRec(row)}>
            <Eye size={13} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(row)}>
            <Edit size={13} />
          </button>
          <button
            type="button"
            className={`btn btn-sm ${row.isActive ? 'btn-danger' : 'btn-success'}`}
            onClick={() => setToggleTarget(row)}
          >
            <Power size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Receptionist Management</h2>
          <p className="page-description">Manage front-desk reception staff, counters, and account access.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Receptionist
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, staff ID, or desk..."
          />
        </div>
        <DataTable columns={columns} data={filtered} />
      </div>

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingRec ? `Edit ${editingRec.name}` : 'Add Receptionist'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="rec-form" className="btn btn-primary">
              Save Staff
            </button>
          </>
        }
      >
        <form id="rec-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <FormInput
            label="Full Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            error={errors.name}
            required
          />
          <div className="form-grid">
            <FormInput
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              error={errors.email}
              required
            />
            <FormInput
              label="Phone"
              name="phone"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              error={errors.phone}
              required
            />
          </div>
          <div className="form-grid">
            <FormInput
              label="Assigned Desk"
              name="desk"
              value={form.desk}
              onChange={(e) => setForm((p) => ({ ...p, desk: e.target.value }))}
              error={errors.desk}
              required
            />
            <FormInput
              label="Shift Timings"
              name="shift"
              value={form.shift}
              onChange={(e) => setForm((p) => ({ ...p, shift: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewRec)}
        onClose={() => setViewRec(null)}
        title={viewRec?.name || 'Receptionist Details'}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewRec(null)}>
            Close
          </button>
        }
      >
        {viewRec && (
          <div className="card-beige grid-2" style={{ gap: '1rem' }}>
            <div>
              <div className="text-xs text-slate">Staff ID</div>
              <div className="text-sm font-bold text-navy">{viewRec.employeeId}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Status</div>
              <StatusBadge status={viewRec.isActive ? 'ACTIVE' : 'INACTIVE'} />
            </div>
            <div>
              <div className="text-xs text-slate">Email</div>
              <div className="text-sm font-bold text-navy">{viewRec.email}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Phone</div>
              <div className="text-sm font-bold text-navy">{viewRec.phone}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Desk</div>
              <div className="text-sm font-bold text-navy">{viewRec.desk}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Shift</div>
              <div className="text-sm font-bold text-navy">{viewRec.shift}</div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => {
          if (toggleTarget) {
            updateReceptionist(toggleTarget.id, { isActive: !toggleTarget.isActive });
          }
        }}
        title={toggleTarget?.isActive ? 'Deactivate Account' : 'Activate Account'}
        message={`${toggleTarget?.isActive ? 'Deactivate' : 'Activate'} account for ${
          toggleTarget?.name
        }?`}
        confirmText={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
      />
    </div>
  );
}
