import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText, CheckCircle, Clock, Archive, Users,
  FolderOpen, Tag, MessageSquare, TrendingUp, Eye,
  Plus, Star,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getDashboardStats, getTopArticles } from '../api/analytics'
import { getArticles } from '../api/articles'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'

const STAT_CONFIGS = [
  { key: 'total_articles',    label: 'Total Articles',   icon: FileText,      color: 'var(--blue)',   bg: 'var(--blue-bg)'   },
  { key: 'approved_articles', label: 'Published',        icon: CheckCircle,   color: 'var(--green)',  bg: 'var(--green-bg)'  },
  { key: 'pending_approvals', label: 'Pending Review',   icon: Clock,         color: 'var(--yellow)', bg: 'var(--yellow-bg)' },
  { key: 'active_users',      label: 'Active Users',     icon: Users,         color: 'var(--purple)', bg: 'var(--purple-bg)' },
  { key: 'archived_articles', label: 'Archived',         icon: Archive,       color: 'var(--text-3)', bg: 'var(--elevated)'  },
  { key: 'total_categories',  label: 'Categories',       icon: FolderOpen,    color: 'var(--amber)',  bg: 'var(--amber-glow)'},
  { key: 'total_tags',        label: 'Tags',             icon: Tag,           color: 'var(--blue)',   bg: 'var(--blue-bg)'   },
  { key: 'total_comments',    label: 'Comments',         icon: MessageSquare, color: 'var(--green)',  bg: 'var(--green-bg)'  },
]

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div
      className="rounded-xl p-4 flex items-center gap-3.5"
      style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: bg, border: `1px solid ${color}22` }}
      >
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <div
          className="text-xl font-bold leading-none mb-0.5"
          style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
        >
          {value ?? '—'}
        </div>
        <div className="text-xs" style={{ color: 'var(--text-3)' }}>{label}</div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, isAdmin, canWrite } = useAuth()
  const [stats, setStats] = useState(null)
  const [topArticles, setTopArticles] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [recRes, topRes] = await Promise.all([
          getArticles({ page: 1, per_page: 5, sort_by: 'created_at', sort_order: 'desc' }),
          getTopArticles(5),
        ])
        setRecent(recRes.data.data)
        setTopArticles(topRes.data)
        if (isAdmin) {
          const statsRes = await getDashboardStats()
          setStats(statsRes.data)
        }
      } catch { /* ignore */ }
      finally { setLoading(false) }
    }
    load()
  }, [isAdmin])

  if (loading) return <Spinner />

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="page-title"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Welcome back,{' '}
            <span style={{ color: 'var(--amber)' }}>{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="text-sm mt-1.5" style={{ color: 'var(--text-3)' }}>
            Your knowledge base at a glance
          </p>
        </div>
        {canWrite && (
          <Link to="/articles/new" className="btn-primary gap-2 shrink-0">
            <Plus size={15} /> New Article
          </Link>
        )}
      </div>

      {/* Stats grid — admin only */}
      {isAdmin && stats && (
        <div>
          <h2 className="section-title mb-3 flex items-center gap-2">
            <span
              className="text-[10px] uppercase tracking-widest px-2 py-0.5 rounded"
              style={{
                background: 'var(--amber-glow)',
                color: 'var(--amber)',
                fontFamily: '"JetBrains Mono", monospace',
                border: '1px solid var(--amber-muted)',
              }}
            >
              Overview
            </span>
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STAT_CONFIGS.map(cfg => (
              <StatCard key={cfg.key} {...cfg} value={stats[cfg.key]} />
            ))}
          </div>
        </div>
      )}

      {/* Two-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Articles */}
        <div
          className="rounded-xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <h2 className="section-title flex items-center gap-2">
              <TrendingUp size={16} style={{ color: 'var(--amber)' }} />
              Top Articles
            </h2>
            <Link
              to="/articles"
              className="text-xs transition-colors"
              style={{ color: 'var(--amber-dim)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--amber)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--amber-dim)'}
            >
              View all →
            </Link>
          </div>

          {topArticles.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text-3)' }}>
              No published articles yet.
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {topArticles.map((a, i) => (
                <Link
                  key={a.id}
                  to={`/articles/${a.id}`}
                  className="flex items-center gap-3.5 px-5 py-3.5 transition-colors"
                  style={{ color: 'inherit' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--elevated)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span
                    className="text-sm font-bold w-5 text-center shrink-0"
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      color: i === 0 ? 'var(--amber)' : 'var(--text-3)',
                    }}
                  >
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{a.title}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="flex items-center gap-1 text-[11px]" style={{ color: 'var(--text-3)' }}>
                        <Eye size={11} /> {a.view_count}
                      </span>
                      {a.avg_rating && (
                        <span className="flex items-center gap-1 text-[11px]" style={{ color: 'var(--yellow)' }}>
                          <Star size={10} fill="currentColor" /> {Number(a.avg_rating).toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Articles */}
        <div
          className="rounded-xl"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <h2 className="section-title flex items-center gap-2">
              <FileText size={16} style={{ color: 'var(--blue)' }} />
              Recent Articles
            </h2>
            {canWrite && (
              <Link to="/articles/new" className="btn-primary py-1 px-2.5 text-xs gap-1">
                <Plus size={12} /> New
              </Link>
            )}
          </div>

          {recent.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm" style={{ color: 'var(--text-3)' }}>
              No articles yet.
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {recent.map(a => (
                <Link
                  key={a.id}
                  to={`/articles/${a.id}`}
                  className="flex items-center gap-3 px-5 py-3.5 transition-colors"
                  style={{ color: 'inherit' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--elevated)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{a.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                      {a.author?.name}
                      <span className="mx-1.5" style={{ color: 'var(--border)' }}>·</span>
                      {new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
