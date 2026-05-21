import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Eye, Calendar } from 'lucide-react'
import { getArticles } from '../../api/articles'
import { getCategories } from '../../api/categories'
import { useAuth } from '../../context/AuthContext'
import StatusBadge from '../../components/StatusBadge'
import Pagination from '../../components/Pagination'
import Spinner from '../../components/Spinner'

const STATUS_OPTIONS = ['', 'draft', 'pending_approval', 'approved', 'rejected', 'archived']

export default function ArticleList() {
  const { canWrite } = useAuth()
  const [articles, setArticles] = useState([])
  const [meta, setMeta] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    page: 1, per_page: 15, status: '', category_id: '', sort_by: 'created_at', sort_order: 'desc',
  })

  useEffect(() => { getCategories().then(r => setCategories(r.data)) }, [])

  useEffect(() => {
    setLoading(true)
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
    getArticles(params)
      .then(r => { setArticles(r.data.data); setMeta(r.data.meta) })
      .finally(() => setLoading(false))
  }, [filters])

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))

  const selectStyle = {
    background: 'var(--elevated)',
    border: '1px solid var(--border)',
    color: 'var(--text-2)',
    borderRadius: 8,
    padding: '6px 12px',
    fontSize: 13,
    outline: 'none',
    fontFamily: '"DM Sans", sans-serif',
    minWidth: 160,
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Articles</h1>
        {canWrite && (
          <Link to="/articles/new" className="btn-primary">
            <Plus size={15} /> New Article
          </Link>
        )}
      </div>

      {/* Filters */}
      <div
        className="flex flex-wrap gap-3 px-4 py-3 rounded-xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
      >
        <select style={selectStyle} value={filters.status} onChange={e => set('status', e.target.value)}>
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.filter(Boolean).map(s => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <select style={selectStyle} value={filters.category_id} onChange={e => set('category_id', e.target.value)}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select style={selectStyle} value={filters.sort_by} onChange={e => set('sort_by', e.target.value)}>
          <option value="created_at">Newest</option>
          <option value="view_count">Most Viewed</option>
          <option value="updated_at">Recently Updated</option>
        </select>
      </div>

      {loading ? <Spinner /> : (
        <>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Views</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {articles.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-3)' }}>
                      No articles found.
                    </td>
                  </tr>
                )}
                {articles.map(a => (
                  <tr key={a.id}>
                    <td>
                      <Link
                        to={`/articles/${a.id}`}
                        className="font-medium transition-colors"
                        style={{ color: 'var(--amber)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--amber)'}
                      >
                        {a.title}
                      </Link>
                      {a.tags?.length > 0 && (
                        <div className="flex gap-1 flex-wrap mt-1">
                          {a.tags.map(t => (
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
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{a.author?.name}</td>
                    <td style={{ color: 'var(--text-3)' }}>{a.category?.name ?? '—'}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>
                      <span className="flex items-center gap-1" style={{ color: 'var(--text-3)' }}>
                        <Eye size={12} /> {a.view_count}
                      </span>
                    </td>
                    <td>
                      <span className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-3)' }}>
                        <Calendar size={11} />
                        {new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={meta} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />
        </>
      )}
    </div>
  )
}
