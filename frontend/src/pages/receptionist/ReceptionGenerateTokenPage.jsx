import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Flag, Ticket } from 'lucide-react';
import SelectInput from '../../components/forms/SelectInput';
import FormInput from '../../components/forms/FormInput';
import SearchBar from '../../components/common/SearchBar';
import TokenCard from '../../components/queue/TokenCard';
import { useHospital } from '../../context/HospitalContext';
import { useTokenActions } from '../../hooks/useTokenActions';
import { ROLES } from '../../utils/constants';
import { getTokenQueueMetrics } from '../../utils/queueUtils';

export default function ReceptionGenerateTokenPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    patients,
    departments,
    doctors,
    tokens,
    settings,
    generateToken,
  } = useHospital();
  const { downloadToken, printToken } = useTokenActions();

  const [patientSearch, setPatientSearch] = useState('');
  const [patientId, setPatientId] = useState(location.state?.patientId || '');
  const [departmentId, setDepartmentId] = useState('dept-1');
  const [doctorId, setDoctorId] = useState('');
  const [isPriority, setIsPriority] = useState(false);
  const [priorityReason, setPriorityReason] = useState('');
  const [error, setError] = useState('');
  const [createdTokenId, setCreatedTokenId] = useState(null);

  const filteredPatients = useMemo(() => {
    if (!patientSearch.trim()) return patients;
    const q = patientSearch.toLowerCase();
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.patientCode.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
    );
  }, [patients, patientSearch]);

  const deptDoctors = useMemo(
    () =>
      doctors.filter(
        (d) => d.isActive && (!departmentId || d.departmentId === departmentId)
      ),
    [doctors, departmentId]
  );

  const createdToken = useMemo(
    () => (createdTokenId ? tokens.find((t) => t.id === createdTokenId) : null),
    [createdTokenId, tokens]
  );

  const metrics = useMemo(
    () =>
      createdToken
        ? getTokenQueueMetrics(tokens, createdToken, settings.defaultConsultationMinutes)
        : null,
    [tokens, createdToken, settings.defaultConsultationMinutes]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!patientId) {
      setError('Please select a patient.');
      return;
    }
    if (!departmentId || !doctorId) {
      setError('Please select both department and doctor.');
      return;
    }

    const res = await generateToken({
      patientId,
      doctorId,
      visitType: 'Walk-in',
      isPriority,
      priorityReason,
      actorRole: ROLES.RECEPTIONIST,
    });

    if (!res.success) {
      setError(res.error);
      return;
    }
    setCreatedTokenId(res.token.id);
    setIsPriority(false);
    setPriorityReason('');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Generate Walk-in Token</h2>
          <p className="page-description">
            Walk-in tokens join the exact same doctor-wise queue as online patient tokens.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3 className="card-title mb-4">Walk-in Token Details</h3>

          {error && (
            <div
              className="mb-4"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="form-group">
              <label className="form-label">Find Patient</label>
              <SearchBar
                value={patientSearch}
                onChange={setPatientSearch}
                placeholder="Filter patient dropdown by name, PAT ID, or phone..."
              />
            </div>

            <SelectInput
              label="Select Patient"
              name="patientId"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              options={filteredPatients.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.patientCode} • ${p.phone})`,
              }))}
              placeholder="Choose registered patient"
              required
            />

            <div className="form-grid">
              <SelectInput
                label="Department"
                name="departmentId"
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setDoctorId('');
                }}
                options={departments
                  .filter((d) => d.isActive)
                  .map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))}
                required
              />
              <SelectInput
                label="Doctor"
                name="doctorId"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                options={deptDoctors.map((doc) => ({
                  value: doc.id,
                  label: `${doc.name} (${doc.availabilityStatus})`,
                }))}
                placeholder="Select doctor"
                required
              />
            </div>

            <div className="card-beige flex flex-col gap-3">
              <label className="flex items-center gap-2 text-sm font-bold text-navy" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isPriority}
                  onChange={(e) => setIsPriority(e.target.checked)}
                />
                <Flag size={15} className="text-navy" />
                <span>Mark as Controlled Priority Patient</span>
              </label>

              {isPriority && (
                <FormInput
                  label="Priority Reason"
                  name="priorityReason"
                  value={priorityReason}
                  onChange={(e) => setPriorityReason(e.target.value)}
                  placeholder="e.g. Senior Citizen, Differently Abled, Post-op Follow-up"
                  required
                />
              )}
            </div>

            <button type="submit" className="btn btn-primary w-full">
              <Ticket size={16} /> Issue Walk-in Token
            </button>
          </form>
        </div>

        <div>
          {createdToken ? (
            <TokenCard
              token={createdToken}
              position={metrics?.position}
              estimatedWaitMinutes={metrics?.estimatedWaitMinutes}
              onPrint={printToken}
              onDownload={(tok) => downloadToken(tok, metrics)}
              extraActions={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/receptionist/queues')}
                >
                  Manage Queues
                </button>
              }
            />
          ) : (
            <div className="card-beige" style={{ padding: '2rem', textAlign: 'center' }}>
              <Ticket size={40} className="text-navy" style={{ margin: '0 auto 0.85rem' }} />
              <h3>Walk-in Token Slip</h3>
              <p className="text-sm text-slate mt-2">
                Select a patient and doctor to issue a token slip that updates all dashboards instantly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
