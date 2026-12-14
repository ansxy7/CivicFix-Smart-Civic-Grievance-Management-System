import { CheckCircle2, Clock, Wrench } from 'lucide-react';

const STATUS_CONFIG = {
  Pending: {
    className: 'status-badge--pending',
    Icon: Clock,
  },
  'In Progress': {
    className: 'status-badge--in-progress',
    Icon: Wrench,
  },
  Resolved: {
    className: 'status-badge--resolved',
    Icon: CheckCircle2,
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
  const { Icon } = config;

  return (
    <span className={`status-badge ${config.className}`}>
      <Icon size={14} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
