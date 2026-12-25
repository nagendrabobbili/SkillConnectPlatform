import { CheckCircle2, Clock, Wrench, ThumbsUp, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'PENDING', label: 'Request Sent', desc: 'Awaiting mechanic response', icon: Clock },
  { key: 'ACCEPTED', label: 'Accepted', desc: 'Confirmed by mechanic', icon: ThumbsUp },
  { key: 'IN_PROGRESS', label: 'In Progress', desc: 'Service underway', icon: Wrench },
  { key: 'COMPLETED', label: 'Completed', desc: 'Service finished', icon: CheckCircle2 },
];

export default function BookingTimeline({ status }) {
  if (status === 'REJECTED' || status === 'CANCELLED') {
    return (
      <div className="alert alert-error">
        <XCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
        <span>
          This booking was <strong>{status === 'REJECTED' ? 'rejected by the mechanic' : 'cancelled'}</strong>.
        </span>
      </div>
    );
  }

  const activeIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="timeline" aria-label="Booking progress">
      {STEPS.map((step, idx) => {
        const Icon = step.icon;
        const isDone = idx < activeIdx || status === 'COMPLETED';
        const isActive = idx === activeIdx && status !== 'COMPLETED';
        return (
          <div
            key={step.key}
            className={`timeline-step ${isDone ? 'done' : isActive ? 'active' : ''}`}
          >
            <div className="flex items-center gap-2">
              <Icon size={15} />
              <span className="timeline-label">{step.label}</span>
            </div>
            <span className="text-xs text-muted">{step.desc}</span>
          </div>
        );
      })}
    </div>
  );
}
