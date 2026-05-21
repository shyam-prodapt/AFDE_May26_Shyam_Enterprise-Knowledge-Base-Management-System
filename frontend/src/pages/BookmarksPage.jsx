import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { getBookmarks, removeBookmark } from '../api/bookmarks'
import Spinner from '../components/Spinner'

export default function BookmarksPage() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => getBookmarks().then(r => setArticles(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleRemove = async (id) => {
    await removeBookmark(id)
    toast.success('Bookmark removed')
    load()
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5">
      <h1 className="page-title flex items-center gap-2.5">
        <Bookmark size={22} style={{ color: 'var(--amber)' }} /> Saved Articles
      </h1>

      {articles.length === 0 ? (
        <div
          className="rounded-xl py-16 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <Bookmark size={36} className="mx-auto mb-3" style={{ color: 'var(--text-3)' }} />
          <p className="font-medium text-sm" style={{ color: 'var(--text-2)' }}>No bookmarks yet.</p>
          <p className="text-sm mt-1 mb-5" style={{ color: 'var(--text-3)' }}>
            Save articles you want to read later by clicking Save on any article.
          </p>
          <Link to="/articles" className="btn-primary inline-flex">Browse Articles</Link>
        </div>
      ) : (
        <div className="space-y-2.5">
          {articles.map(a => (
            <div
              key={a.id}
              className="rounded-xl p-4 flex items-start gap-4"
              style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="flex-1 min-w-0">
                <Link
                  to={`/articles/${a.id}`}
                  className="font-semibold text-sm transition-colors"
                  style={{ color: 'var(--amber)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--amber)'}
                >
                  {a.title}
                </Link>
                {a.description && (
                  <p className="text-sm mt-1 line-clamp-2" style={{ color: 'var(--text-3)' }}>{a.description}</p>
                )}
                <div className="flex items-center gap-3 mt-1.5 text-xs" style={{ color: 'var(--text-3)' }}>
                  <span>{a.author?.name}</span>
                  <span className="flex items-center gap-0.5"><Eye size={11} /> {a.view_count}</span>
                  {a.category && <span>{a.category.name}</span>}
                </div>
              </div>
              <button
                onClick={() => handleRemove(a.id)}
                className="shrink-0 p-1.5 rounded-lg transition-all"
                style={{ color: 'var(--yellow)', background: 'transparent' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--red-bg)'; e.currentTarget.style.color = 'var(--red)' }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--yellow)' }}
              >
                <Bookmark size={15} fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
