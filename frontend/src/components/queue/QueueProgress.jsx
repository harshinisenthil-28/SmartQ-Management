import StatusBadge from '../common/StatusBadge';

export default function QueueProgress({
  currentlyServing,
  nextPatient,
  waitingCount,
  yourToken,
  patientsAhead = 0,
}) {
  const totalAheadAndSelf = Math.max(1, patientsAhead + 1);
  const progressPct =
    yourToken?.status === 'IN_CONSULTATION' || yourToken?.status === 'COMPLETED'
      ? 100
      : yourToken?.status === 'CALLED'
      ? 90
      : Math.max(12, Math.round((1 / totalAheadAndSelf) * 100));

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Live Queue Tracking</h3>
          <p className="card-subtitle">Real-time doctor consultation progress</p>
        </div>
        {yourToken && <StatusBadge status={yourToken.status} />}
      </div>

      <div className="grid-2" style={{ gap: '0.85rem', marginBottom: '1.15rem' }}>
        <div className="card-beige">
          <div className="text-xs font-semibold text-slate">CURRENTLY CONSULTING</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-navy)', marginTop: '0.2rem' }}>
            {currentlyServing ? currentlyServing.tokenNumber : 'None'}
          </div>
          <div className="text-xs text-slate">
            {currentlyServing ? currentlyServing.patientName : 'Doctor ready for next'}
          </div>
        </div>

        <div className="card-beige">
          <div className="text-xs font-semibold text-slate">NEXT PATIENT</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-navy)', marginTop: '0.2rem' }}>
            {nextPatient ? nextPatient.tokenNumber : 'None'}
          </div>
          <div className="text-xs text-slate">
            {nextPatient ? nextPatient.patientName : 'Queue clear'}
          </div>
        </div>

        <div className="card-beige">
          <div className="text-xs font-semibold text-slate">PATIENTS WAITING</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-navy)', marginTop: '0.2rem' }}>
            {waitingCount}
          </div>
          <div className="text-xs text-slate">Active in this doctor queue</div>
        </div>

        <div
          className="card-beige"
          style={{
            borderColor: 'var(--color-navy)',
            background: 'rgba(20, 43, 74, 0.06)',
          }}
        >
          <div className="text-xs font-semibold text-navy">YOUR TOKEN</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-navy)', marginTop: '0.2rem' }}>
            {yourToken ? yourToken.tokenNumber : 'No Active Token'}
          </div>
          <div className="text-xs text-slate">
            {yourToken ? `${patientsAhead} patient(s) ahead of you` : 'Generate a token to join'}
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-navy mb-2">
          <span>Queue Progress</span>
          <span>{progressPct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>
    </div>
  );
}
