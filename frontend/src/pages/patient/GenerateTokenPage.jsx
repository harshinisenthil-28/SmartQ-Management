import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Stethoscope, Ticket, Users } from 'lucide-react';
import SelectInput from '../../components/forms/SelectInput';
import StatusBadge from '../../components/common/StatusBadge';
import TokenCard from '../../components/queue/TokenCard';
import { useAuth } from '../../context/AuthContext';
import { useHospital } from '../../context/HospitalContext';
import { useTokenActions } from '../../hooks/useTokenActions';
import { ROLES, TOKEN_STATUS } from '../../utils/constants';
import { getTodayISO } from '../../utils/dateUtils';
import {
  getDoctorQueue,
  getTokenQueueMetrics,
  getWaitingTokensForDoctor,
} from '../../utils/queueUtils';

export default function GenerateTokenPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    departments,
    doctors,
    tokens,
    pausedDoctorIds,
    settings,
    generateToken,
  } = useHospital();
  const { downloadToken, printToken } = useTokenActions();

  const [departmentId, setDepartmentId] = useState(location.state?.departmentId || 'dept-1');
  const [doctorId, setDoctorId] = useState(location.state?.doctorId || '');
  const [error, setError] = useState('');
  const [generatedTokenId, setGeneratedTokenId] = useState(null);

  const activeDepartments = departments.filter((d) => d.isActive);
  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.isActive && (!departmentId || d.departmentId === departmentId)),
    [doctors, departmentId]
  );

  const selectedDoctor = doctors.find((d) => d.id === doctorId) || null;
  const today = getTodayISO();

  const previewWaitingCount = selectedDoctor
    ? getWaitingTokensForDoctor(tokens, selectedDoctor.id, today).length
    : 0;
  const previewCurrentServing = selectedDoctor
    ? getDoctorQueue(tokens, selectedDoctor.id, today).find(
        (t) => t.status === TOKEN_STATUS.IN_CONSULTATION || t.status === TOKEN_STATUS.CALLED
      )
    : null;
  const isDoctorPaused = selectedDoctor ? pausedDoctorIds.includes(selectedDoctor.id) : false;

  const generatedToken = useMemo(
    () => (generatedTokenId ? tokens.find((t) => t.id === generatedTokenId) : null),
    [generatedTokenId, tokens]
  );

  const generatedMetrics = useMemo(
    () =>
      generatedToken
        ? getTokenQueueMetrics(tokens, generatedToken, settings.defaultConsultationMinutes)
        : null,
    [tokens, generatedToken, settings.defaultConsultationMinutes]
  );

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (!departmentId || !doctorId) {
      setError('Please select both a department and a doctor.');
      return;
    }

    const res = await generateToken({
      patientId: user.id,
      doctorId,
      visitType: 'Online',
      actorRole: ROLES.PATIENT,
    });

    if (!res.success) {
      setError(res.error);
      return;
    }
    setGeneratedTokenId(res.token.id);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Generate Digital Token</h2>
          <p className="page-description">
            Select a department and doctor to receive an instant sequential token persisted across all hospital dashboards.
          </p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <h3 className="card-title mb-4">Token Generation Form</h3>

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

          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            <SelectInput
              label="Department"
              name="departmentId"
              value={departmentId}
              onChange={(e) => {
                setDepartmentId(e.target.value);
                setDoctorId('');
                setError('');
              }}
              options={activeDepartments.map((d) => ({
                value: d.id,
                label: `${d.name} (${d.code})`,
              }))}
              required
            />

            <SelectInput
              label="Select Doctor"
              name="doctorId"
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setError('');
              }}
              options={deptDoctors.map((doc) => ({
                value: doc.id,
                label: `${doc.name} — ${doc.availabilityStatus.replace('_', ' ')}`,
              }))}
              placeholder="Choose consulting doctor"
              required
            />

            {selectedDoctor && (
              <div className="card-beige flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-navy flex items-center gap-2">
                    <Stethoscope size={16} /> {selectedDoctor.name}
                  </span>
                  <StatusBadge
                    status={isDoctorPaused ? 'PAUSED' : selectedDoctor.availabilityStatus}
                  />
                </div>
                <div className="text-xs text-slate">
                  {selectedDoctor.specialization} • Room {selectedDoctor.roomNumber}
                </div>
                <div className="flex items-center justify-between flex-wrap gap-2 mt-2 text-xs font-semibold text-navy">
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> {selectedDoctor.consultationHours}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={14} /> {previewWaitingCount} Waiting
                  </span>
                </div>
                {previewCurrentServing && (
                  <div className="text-xs text-slate">
                    Currently Serving: <strong>{previewCurrentServing.tokenNumber}</strong>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full mt-2"
              disabled={
                !selectedDoctor ||
                selectedDoctor.availabilityStatus === 'UNAVAILABLE' ||
                isDoctorPaused
              }
            >
              <Ticket size={17} /> Generate Token
            </button>
          </form>
        </div>

        <div>
          {generatedToken ? (
            <TokenCard
              token={generatedToken}
              position={generatedMetrics?.position}
              estimatedWaitMinutes={generatedMetrics?.estimatedWaitMinutes}
              onPrint={printToken}
              onDownload={(tok) => downloadToken(tok, generatedMetrics)}
              extraActions={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/patient/queue')}
                >
                  Go to My Queue <ArrowRight size={14} />
                </button>
              }
            />
          ) : (
            <div className="card-beige" style={{ padding: '2rem', textAlign: 'center' }}>
              <Ticket size={40} className="text-navy" style={{ margin: '0 auto 0.85rem' }} />
              <h3 style={{ fontSize: '1.1rem' }}>Token Confirmation Preview</h3>
              <p className="text-sm text-slate mt-2">
                Select a department and doctor on the left, then click{' '}
                <strong>Generate Token</strong> to receive your sequential digital OPD token.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
