import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ meta, onPageChange }) {
  if (!meta || meta.total_pages <= 1) return null
  const { page, total_pages, total, per_page } = meta
  const start = (page - 1) * per_page + 1
  const end   = Math.min(page * per_page, total)

  return (
    <div className="flex items-center justify-between mt-4 text-xs" style={{ color: 'var(--text-3)' }}>
      <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>
        {start}–{end} of {total}
      </span>
      <div className="flex gap-1">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="p-1.5 rounded-lg transition-colors disabled:opacity-30"
          style={{ color: 'var(--text-3)', background: 'transparent' }}
          onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = 'var(--elevated)')}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <ChevronLeft size={15} />
        </button>

        {Array.from({ length: total_pages }, (_, i) => i + 1)
          .filter(p => Math.abs(p - page) <= 2)
          .map(p => (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className="px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
              style={p === page
                ? { background: 'var(--amber-glow)', color: 'var(--amber)', border: '1px solid var(--amber-muted)' }
                : { color: 'var(--text-3)', background: 'transparent', border: '1px solid transparent' }
              }
              onMouseEnter={e => p !== page && (e.currentTarget.style.background = 'var(--elevated)')}
              onMouseLeave={e => p !== page && (e.currentTarget.style.background = 'transparent')}
            >
              {p}
            </button>
          ))}

        <button
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
          className="p-1.5 rounded-lg transition-colors disabled:opacity-30"
          style={{ color: 'var(--text-3)', background: 'transparent' }}
          onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = 'var(--elevated)')}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
