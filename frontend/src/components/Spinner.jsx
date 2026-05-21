export default function Spinner({ className = 'h-8 w-8' }) {
  return (
    <div className="flex justify-center items-center py-12">
      <div
        className={`animate-spin rounded-full border-2 border-t-transparent ${className}`}
        style={{ borderColor: 'var(--border)', borderTopColor: 'var(--amber)' }}
      />
    </div>
  )
}
