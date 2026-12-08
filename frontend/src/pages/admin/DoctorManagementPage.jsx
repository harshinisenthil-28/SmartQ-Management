import { useMemo, useState } from 'react';
import { Edit, Eye, Plus, Power } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import FormInput from '../../components/forms/FormInput';
import SelectInput from '../../components/forms/SelectInput';
import { useHospital } from '../../context/HospitalContext';
import { DOCTOR_AVAILABILITY } from '../../utils/constants';

const EMPTY_DOC = {
  name: '',
  email: '',
  phone: '',
  specialization: '',
  experience: '8 Years Experience',
  departmentId: 'dept-1',
  consultationHours: '09:00 AM – 01:00 PM',
  availabilityStatus: DOCTOR_AVAILABILITY.AVAILABLE,
  roomNumber: 'OPD-106',
};

export default function DoctorManagementPage() {
  const { doctors, departments, addDoctor, updateDoctor } = useHospital();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [viewDoc, setViewDoc] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_DOC);
  const [errors, setErrors] = useState({});

  const filtered = useMemo(() => {
    return doctors
      .filter((d) => (deptFilter === 'ALL' ? true : d.departmentId === deptFilter))
      .filter((d) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          d.name.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          d.departmentName.toLowerCase().includes(q)
        );
      });
  }, [doctors, deptFilter, search]);

  const openAdd = () => {
    setEditingDoc(null);
    setForm(EMPTY_DOC);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (doc) => {
    setEditingDoc(doc);
    setForm({
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      specialization: doc.specialization,
      experience: doc.experience || '5+ Years Experience',
      departmentId: doc.departmentId,
      consultationHours: doc.consultationHours,
      availabilityStatus: doc.availabilityStatus,
      roomNumber: doc.roomNumber || '',
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Doctor name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone is required.';
    if (!form.specialization.trim()) nextErrors.specialization = 'Specialization is required.';
    if (!form.departmentId) nextErrors.departmentId = 'Select a department.';
    if (!form.consultationHours.trim()) nextErrors.consultationHours = 'Consultation hours required.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    if (editingDoc) {
      updateDoctor(editingDoc.id, form);
    } else {
      addDoctor(form);
    }
    setFormOpen(false);
  };

  const columns = [
    { key: 'name', header: 'Doctor Name', sortable: true },
    { key: 'departmentName', header: 'Department', sortable: true },
    { key: 'specialization', header: 'Specialization' },
    { key: 'consultationHours', header: 'Hours' },
    {
      key: 'availabilityStatus',
      header: 'Availability',
      render: (row) => <StatusBadge status={row.availabilityStatus} />,
    },
    {
      key: 'isActive',
      header: 'Account',
      render: (row) => <StatusBadge status={row.isActive ? 'ACTIVE' : 'INACTIVE'} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setViewDoc(row)}>
            <Eye size={13} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(row)}>
            <Edit size={13} />
          </button>
          <button
            type="button"
            className={`btn btn-sm ${row.isActive ? 'btn-danger' : 'btn-success'}`}
            onClick={() => setToggleTarget(row)}
            title={row.isActive ? 'Deactivate Doctor' : 'Activate Doctor'}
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
          <h2 className="page-title">Doctor Management</h2>
          <p className="page-description">Add, edit, assign departments, and manage doctor availability.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-filters">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search doctor name or specialization..."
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

        <DataTable columns={columns} data={filtered} />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingDoc ? `Edit ${editingDoc.name}` : 'Add New Doctor'}
        size="lg"
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="doctor-form" className="btn btn-primary">
              {editingDoc ? 'Save Changes' : 'Add Doctor'}
            </button>
          </>
        }
      >
        <form id="doctor-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="form-grid">
            <FormInput
              label="Doctor Name"
              name="name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Dr. Suresh Nair"
              error={errors.name}
              required
            />
            <FormInput
              label="Specialization"
              name="specialization"
              value={form.specialization}
              onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
              placeholder="MD General Medicine"
              error={errors.specialization}
              required
            />
          </div>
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
            <SelectInput
              label="Department"
              name="departmentId"
              value={form.departmentId}
              onChange={(e) => setForm((p) => ({ ...p, departmentId: e.target.value }))}
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
              error={errors.departmentId}
              required
            />
            <SelectInput
              label="Availability Status"
              name="availabilityStatus"
              value={form.availabilityStatus}
              onChange={(e) => setForm((p) => ({ ...p, availabilityStatus: e.target.value }))}
              options={[
                { value: DOCTOR_AVAILABILITY.AVAILABLE, label: 'Available' },
                { value: DOCTOR_AVAILABILITY.ON_BREAK, label: 'On Break' },
                { value: DOCTOR_AVAILABILITY.UNAVAILABLE, label: 'Unavailable' },
              ]}
            />
          </div>
          <div className="form-grid">
            <FormInput
              label="Consultation Hours"
              name="consultationHours"
              value={form.consultationHours}
              onChange={(e) => setForm((p) => ({ ...p, consultationHours: e.target.value }))}
              error={errors.consultationHours}
              required
            />
            <FormInput
              label="OPD Room"
              name="roomNumber"
              value={form.roomNumber}
              onChange={(e) => setForm((p) => ({ ...p, roomNumber: e.target.value }))}
            />
          </div>
          <FormInput
            label="Clinical Experience"
            name="experience"
            value={form.experience}
            onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
            placeholder="e.g. 12 Years Experience"
          />
        </form>
      </Modal>

      {/* View Doctor Modal */}
      <Modal
        isOpen={Boolean(viewDoc)}
        onClose={() => setViewDoc(null)}
        title={viewDoc?.name || 'Doctor Profile'}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewDoc(null)}>
            Close
          </button>
        }
      >
        {viewDoc && (
          <div className="card-beige grid-2" style={{ gap: '1rem' }}>
            <div>
              <div className="text-xs text-slate">Department</div>
              <div className="text-sm font-bold text-navy">{viewDoc.departmentName}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Specialization</div>
              <div className="text-sm font-bold text-navy">{viewDoc.specialization}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Email</div>
              <div className="text-sm font-bold text-navy">{viewDoc.email}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Phone</div>
              <div className="text-sm font-bold text-navy">{viewDoc.phone}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Hours</div>
              <div className="text-sm font-bold text-navy">{viewDoc.consultationHours}</div>
            </div>
            <div>
              <div className="text-xs text-slate">Status</div>
              <StatusBadge status={viewDoc.availabilityStatus} />
            </div>
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => {
          if (toggleTarget) {
            updateDoctor(toggleTarget.id, { isActive: !toggleTarget.isActive });
          }
        }}
        title={toggleTarget?.isActive ? 'Deactivate Doctor' : 'Activate Doctor'}
        message={`Are you sure you want to ${
          toggleTarget?.isActive ? 'deactivate' : 'activate'
        } ${toggleTarget?.name}?`}
        confirmText={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
      />
    </div>
  );
}
