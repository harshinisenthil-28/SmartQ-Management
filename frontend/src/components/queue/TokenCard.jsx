import { Clock, Flag, Printer, Download, User, Building2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatOrdinal, formatTime } from '../../utils/dateUtils';

export default function TokenCard({
  token,
  doctorName,
  departmentName,
  position,
  estimatedWaitMinutes,
  onPrint,
  onDownload,
  extraActions = null,
}) {
  if (!token) return null;

  return (
    <div className="token-ticket print-only-card">
      <div className="token-ticket-header">
        <div>
          <div className="text-xs" style={{ color: 'var(--color-beige-warm)', letterSpacing: '0.08em' }}>
            DIGITAL OPD TOKEN
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '2px' }}>
            SmartQ Care Hospital
          </div>
        </div>
        <div className="flex items-center gap-2">
          {token.isPriority && (
            <span className="badge badge-gold">
              <Flag size={11} /> PRIORITY
            </span>
          )}
          <StatusBadge status={token.status} />
        </div>
      </div>

      <div style={{ padding: '1.5rem' }}>
        <div className="flex items-center justify-between flex-wrap gap-4 pb-4" style={{ borderBottom: '1px dashed var(--color-border-beige)', paddingBottom: '1.25rem' }}>
          <div>
            <div className="text-xs font-semibold text-slate" style={{ textTransform: 'uppercase' }}>
              Token Number
            </div>
            <div className="token-number-display">{token.tokenNumber}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="text-xs font-semibold text-slate" style={{ textTransform: 'uppercase' }}>
              Queue Position
            </div>
            <div style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-navy)' }}>
              {position === 0
                ? 'In Room'
                : position
                ? formatOrdinal(position)
                : '—'}
            </div>
          </div>
        </div>

        <div className="grid-2 mt-4" style={{ gap: '0.85rem' }}>
          <div className="flex items-center gap-2">
            <User size={16} className="text-gold" />
            <div>
              <div className="text-xs text-slate">Patient</div>
              <div className="text-sm font-bold text-navy">{token.patientName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-gold" />
            <div>
              <div className="text-xs text-slate">Department</div>
              <div className="text-sm font-bold text-navy">{departmentName || token.departmentName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <User size={16} className="text-gold" />
            <div>
              <div className="text-xs text-slate">Doctor</div>
              <div className="text-sm font-bold text-navy">{doctorName || token.doctorName}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={16} className="text-gold" />
            <div>
              <div className="text-xs text-slate">Estimated Wait (Est.)</div>
              <div className="text-sm font-bold text-navy">
                {token.status === 'IN_CONSULTATION'
                  ? 'Consulting Now'
                  : token.status === 'COMPLETED'
                  ? 'Completed'
                  : estimatedWaitMinutes !== undefined
                  ? `${estimatedWaitMinutes} Minutes`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {token.isPriority && token.priorityReason && (
          <div className="demo-banner mt-4">
            <Flag size={14} />
            <span>
              <strong>Priority Reason:</strong> {token.priorityReason}
            </span>
          </div>
        )}

        <div
          className="flex items-center justify-between flex-wrap gap-2 mt-4 no-print"
          style={{ paddingTop: '1rem', borderTop: '1px solid var(--color-beige-light)' }}
        >
          <span className="text-xs text-slate">
            Issued at {formatTime(token.createdAt)} • {token.visitType || 'OPD'}
          </span>
          <div className="flex items-center gap-2 flex-wrap">
            {onDownload && (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => onDownload(token)}>
                <Download size={14} /> Download Token
              </button>
            )}
            {onPrint && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onPrint(token)}>
                <Printer size={14} /> Print Token
              </button>
            )}
            {extraActions}
          </div>
        </div>
      </div>
    </div>
  );
}
