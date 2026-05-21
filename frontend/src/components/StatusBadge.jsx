const config = {
  draft:            { label: 'Draft',          bg: 'var(--elevated)',   color: 'var(--text-3)',  border: 'var(--border)'         },
  pending_approval: { label: 'Pending Review', bg: 'var(--yellow-bg)', color: 'var(--yellow)',  border: '#3D2C08'               },
  approved:         { label: 'Published',      bg: 'var(--green-bg)',  color: 'var(--green)',   border: '#0E3020'               },
  rejected:         { label: 'Rejected',       bg: 'var(--red-bg)',    color: 'var(--red)',     border: '#3D1414'               },
  archived:         { label: 'Archived',       bg: 'var(--purple-bg)', color: 'var(--purple)',  border: '#2A1840'               },
}

export default function StatusBadge({ status }) {
  const cfg = config[status] ?? { label: status, bg: 'var(--elevated)', color: 'var(--text-3)', border: 'var(--border)' }
  return (
    <span
      className="badge"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}
    >
      {cfg.label}
    </span>
  )
}
