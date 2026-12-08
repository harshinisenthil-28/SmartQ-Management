import { useState } from 'react';
import { Edit, Eye, Plus, Power, Users } from 'lucide-react';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import FormInput from '../../components/forms/FormInput';
import SelectInput from '../../components/forms/SelectInput';
import { useHospital } from '../../context/HospitalContext';

export default function DepartmentManagementPage() {
  const { departments, doctors, addDepartment, updateDepartment, updateDoctor } = useHospital();

  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [viewDept, setViewDept] = useState(null);
  const [assignDept, setAssignDept] = useState(null);
  const [assignDoctorId, setAssignDoctorId] = useState('');
  const [toggleTarget, setToggleTarget] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', description: '' });
  const [errors, setErrors] = useState({});

  const openAdd = () => {
    setEditingDept(null);
    setForm({ name: '', code: '', description: '' });
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (dept) => {
    setEditingDept(dept);
    setForm({ name: dept.name, code: dept.code, description: dept.description });
    setErrors({});
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Department name is required.';
    if (!form.code.trim()) nextErrors.code = 'Token prefix code (e.g. GM) is required.';
    if (!form.description.trim()) nextErrors.description = 'Description is required.';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    if (editingDept) {
      updateDepartment(editingDept.id, {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase().slice(0, 3),
        description: form.description.trim(),
      });
    } else {
      addDepartment(form);
    }
    setFormOpen(false);
  };

  const handleAssignDoctor = (e) => {
    e.preventDefault();
    if (!assignDept || !assignDoctorId) return;
    updateDoctor(assignDoctorId, { departmentId: assignDept.id });
    setAssignDoctorId('');
    setAssignDept(null);
  };

  const columns = [
    {
      key: 'code',
      header: 'Code',
      sortable: true,
      render: (row) => <span className="badge badge-gold">{row.code}</span>,
    },
    { key: 'name', header: 'Department Name', sortable: true },
    { key: 'description', header: 'Description' },
    {
      key: 'doctorsCount',
      header: 'Assigned Doctors',
      render: (row) => doctors.filter((d) => d.departmentId === row.id && d.isActive).length,
    },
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
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setViewDept(row)}>
            <Eye size={13} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => openEdit(row)}>
            <Edit size={13} />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setAssignDept(row);
              setAssignDoctorId('');
            }}
            title="Assign Doctor"
          >
            <Users size={13} />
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
          <h2 className="page-title">Department Management</h2>
          <p className="page-description">
            Manage clinical departments, token prefix codes, and assigned doctors.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} /> Add Department
        </button>
      </div>

      <div className="card">
        <DataTable columns={columns} data={departments} />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingDept ? `Edit ${editingDept.name}` : 'Add Department'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="dept-form" className="btn btn-primary">
              Save Department
            </button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="form-grid">
            <FormInput
              label="Department Name"
              name="name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Neurology"
              error={errors.name}
              required
            />
            <FormInput
              label="Token Prefix Code"
              name="code"
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              placeholder="e.g. NR"
              error={errors.code}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="dept-desc" className="form-label">Description</label>
            <textarea
              id="dept-desc"
              rows={3}
              className={`form-textarea ${errors.description ? 'has-error' : ''}`}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>
        </form>
      </Modal>

      {/* View Department */}
      <Modal
        isOpen={Boolean(viewDept)}
        onClose={() => setViewDept(null)}
        title={`${viewDept?.name || ''} (${viewDept?.code || ''})`}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setViewDept(null)}>
            Close
          </button>
        }
      >
        {viewDept && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate">{viewDept.description}</p>
            <div>
              <h4 className="text-sm font-bold text-navy mb-2">Assigned Doctors</h4>
              <div className="flex flex-col gap-2">
                {doctors
                  .filter((d) => d.departmentId === viewDept.id)
                  .map((d) => (
                    <div key={d.id} className="card-beige flex items-center justify-between" style={{ padding: '0.65rem 0.9rem' }}>
                      <span className="text-sm font-semibold text-navy">{d.name}</span>
                      <StatusBadge status={d.availabilityStatus} />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Assign Doctor Modal */}
      <Modal
        isOpen={Boolean(assignDept)}
        onClose={() => setAssignDept(null)}
        title={`Assign Doctor to ${assignDept?.name || ''}`}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setAssignDept(null)}>
              Cancel
            </button>
            <button type="submit" form="assign-doc-form" className="btn btn-primary">
              Assign Doctor
            </button>
          </>
        }
      >
        <form id="assign-doc-form" onSubmit={handleAssignDoctor}>
          <SelectInput
            label="Select Doctor"
            name="assignDoctorId"
            value={assignDoctorId}
            onChange={(e) => setAssignDoctorId(e.target.value)}
            options={doctors.map((d) => ({
              value: d.id,
              label: `${d.name} (Currently: ${d.departmentName})`,
            }))}
            required
          />
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={() => {
          if (toggleTarget) {
            updateDepartment(toggleTarget.id, { isActive: !toggleTarget.isActive });
          }
        }}
        title={toggleTarget?.isActive ? 'Deactivate Department' : 'Activate Department'}
        message={`${toggleTarget?.isActive ? 'Deactivate' : 'Activate'} ${toggleTarget?.name}?`}
        confirmText={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={toggleTarget?.isActive ? 'danger' : 'primary'}
      />
    </div>
  );
}
