import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, Eye } from 'lucide-react'
import { search } from '../api/search'
import { getCategories } from '../api/categories'
import StatusBadge from '../components/StatusBadge'
import Pagination from '../components/Pagination'
import Spinner from '../components/Spinner'

const selectStyle = {
  background: 'var(--elevated)',
  border: '1px solid var(--border)',
  color: 'var(--text-2)',
  borderRadius: 8,
  padding: '6px 12px',
  fontSize: 13,
  outline: 'none',
  fontFamily: '"DM Sans", sans-serif',
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [results, setResults] = useState([])
  const [meta, setMeta] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [filters, setFilters] = useState({ category_id: '', sort_by: 'relevance', page: 1, per_page: 15 })

  useEffect(() => { getCategories().then(r => setCategories(r.data)) }, [])

  const doSearch = async (q, f) => {
    if (!q?.trim()) return
    setLoading(true)
    try {
      const r = await search({ q, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '')) })
      setResults(r.data.data)
      setMeta(r.data.meta)
    } finally { setLoading(false) }
  }

  useEffect(() => {
    const q = searchParams.get('q') || ''
    setQuery(q)
    if (q) doSearch(q, filters)
  }, [searchParams.get('q')])

  const handleSearch = (e) => {
    e.preventDefault()
    setSearchParams({ q: query })
    doSearch(query, filters)
  }

  const setFilter = (key, val) => {
    const next = { ...filters, [key]: val, page: 1 }
    setFilters(next)
    if (query.trim()) doSearch(query, next)
  }

  return (
    <div className="space-y-5">
      <h1 className="page-title">Search</h1>

      {/* Search bar */}
      <form
        onSubmit={handleSearch}
        className="flex flex-wrap gap-3 px-4 py-3 rounded-xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-3)' }}
          />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="input pl-9"
            placeholder="Search articles, guides, FAQs…"
          />
        </div>
        <select style={selectStyle} value={filters.category_id} onChange={e => setFilter('category_id', e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select style={selectStyle} value={filters.sort_by} onChange={e => setFilter('sort_by', e.target.value)}>
          <option value="relevance">Relevance</option>
          <option value="views">Most Viewed</option>
          <option value="oldest">Oldest</option>
        </select>
        <button type="submit" className="btn-primary shrink-0">Search</button>
      </form>

      {meta && (
        <p className="text-sm" style={{ color: 'var(--text-3)' }}>
          <span style={{ color: 'var(--amber)' }}>{meta.total}</span> result{meta.total !== 1 ? 's' : ''} for "
          <strong style={{ color: 'var(--text-2)' }}>{searchParams.get('q')}</strong>"
        </p>
      )}

      {loading ? <Spinner /> : (
        <>
          <div className="space-y-2.5">
            {results.length === 0 && query && (
              <div
                className="rounded-xl py-12 text-center"
                style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', color: 'var(--text-3)' }}
              >
                No results found. Try different keywords.
              </div>
            )}
            {results.map(a => (
              <Link
                key={a.id}
                to={`/articles/${a.id}`}
                className="block rounded-xl p-4 transition-all"
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border-subtle)',
                  textDecoration: 'none',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = 'var(--amber-muted)'
                  e.currentTarget.style.background = 'var(--elevated)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--border-subtle)'
                  e.currentTarget.style.background = 'var(--surface)'
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <StatusBadge status={a.status} />
                      {a.category && (
                        <span
                          className="badge"
                          style={{ background: 'var(--blue-bg)', color: 'var(--blue)', border: '1px solid #0E2840' }}
                        >
                          {a.category.name}
                        </span>
                      )}
                    </div>
                    <h3
                      className="font-semibold mb-1"
                      style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
                    >
                      {a.title}
                    </h3>
                    {a.description && (
                      <p className="text-sm line-clamp-2" style={{ color: 'var(--text-3)' }}>{a.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 text-xs" style={{ color: 'var(--text-3)' }}>
                      <span>{a.author?.name}</span>
                      <span>{new Date(a.created_at).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><Eye size={11} /> {a.view_count}</span>
                    </div>
                  </div>
                  {a.tags?.length > 0 && (
                    <div className="flex gap-1 flex-wrap shrink-0">
                      {a.tags.slice(0, 3).map(t => (
                        <span
                          key={t.id}
                          className="badge"
                          style={{ background: 'var(--elevated)', color: 'var(--text-3)', border: '1px solid var(--border)' }}
                        >
                          {t.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
          <Pagination
            meta={meta}
            onPageChange={p => { setFilters(f => ({ ...f, page: p })); doSearch(query, { ...filters, page: p }) }}
          />
        </>
      )}
    </div>
  )
}
