import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const ICON_MAP = {
  error: AlertCircle,
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

export default function AlertBanner({ type = 'info', message }) {
  if (!message) return null;
  const Icon = ICON_MAP[type] || Info;
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
      <span>{message}</span>
    </div>
  );
}
