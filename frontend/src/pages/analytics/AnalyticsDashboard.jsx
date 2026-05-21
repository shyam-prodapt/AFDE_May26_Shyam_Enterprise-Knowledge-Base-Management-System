import { useEffect, useState } from 'react'
import { TrendingUp, Eye, Star, MessageSquare, Users, FolderOpen } from 'lucide-react'
import { getTopArticles, getCategoryStats, getUserActivity } from '../../api/analytics'
import Spinner from '../../components/Spinner'

function Bar({ value, max, color }) {
  const pct = max > 0 ? (value / max) * 100 : 0
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex-1 rounded-full h-1.5"
        style={{ background: 'var(--border)' }}
      >
        <div
          className="h-1.5 rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span
        className="text-xs w-8 text-right shrink-0"
        style={{ color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}
      >
        {value}
      </span>
    </div>
  )
}

function SectionCard({ icon: Icon, iconColor, title, children }) {
  return (
    <div
      className="rounded-xl"
      style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
    >
      <div
        className="px-5 py-4"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <h2 className="section-title flex items-center gap-2">
          <Icon size={16} style={{ color: iconColor }} />
          {title}
        </h2>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

export default function AnalyticsDashboard() {
  const [top, setTop] = useState([])
  const [cats, setCats] = useState([])
  const [activity, setActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getTopArticles(10), getCategoryStats(), getUserActivity(10)])
      .then(([t, c, a]) => { setTop(t.data); setCats(c.data); setActivity(a.data) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  const maxViews    = Math.max(...top.map(a => a.view_count), 1)
  const maxArticles = Math.max(...cats.map(c => c.article_count), 1)

  return (
    <div className="space-y-6">
      <h1 className="page-title">Analytics</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top Articles */}
        <SectionCard icon={TrendingUp} iconColor="var(--amber)" title="Top Articles by Views">
          {top.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-3)' }}>No data yet.</p>
          ) : (
            <div className="space-y-3.5">
              {top.map((a, i) => (
                <div key={a.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 flex-1 min-w-0 mr-3">
                      <span
                        className="text-[11px] shrink-0"
                        style={{ color: i === 0 ? 'var(--amber)' : 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}
                      >
                        #{i + 1}
                      </span>
                      <span className="text-xs truncate" style={{ color: 'var(--text-2)' }}>{a.title}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {a.avg_rating && (
                        <span className="flex items-center gap-0.5 text-[11px]" style={{ color: 'var(--yellow)' }}>
                          <Star size={10} fill="currentColor" /> {Number(a.avg_rating).toFixed(1)}
                        </span>
                      )}
                      <span className="flex items-center gap-0.5 text-[11px]" style={{ color: 'var(--text-3)' }}>
                        <MessageSquare size={10} /> {a.comment_count}
                      </span>
                      <span className="flex items-center gap-0.5 text-[11px]" style={{ color: 'var(--text-3)' }}>
                        <Eye size={10} /> {a.view_count}
                      </span>
                    </div>
                  </div>
                  <Bar value={a.view_count} max={maxViews} color="var(--amber)" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* Category Distribution */}
        <SectionCard icon={FolderOpen} iconColor="var(--blue)" title="Articles per Category">
          {cats.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-3)' }}>No data yet.</p>
          ) : (
            <div className="space-y-3.5">
              {cats.slice(0, 10).map(c => (
                <div key={c.category_id}>
                  <div className="flex justify-between mb-1.5">
                    <span className="text-xs" style={{ color: 'var(--text-2)' }}>{c.category_name}</span>
                  </div>
                  <Bar value={c.article_count} max={maxArticles} color="var(--blue)" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        {/* User Activity */}
        <div
          className="rounded-xl lg:col-span-2"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div
            className="px-5 py-4"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <h2 className="section-title flex items-center gap-2">
              <Users size={16} style={{ color: 'var(--green)' }} />
              Top Contributors
            </h2>
          </div>
          <div className="table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Articles Written</th>
                  <th>Comments</th>
                </tr>
              </thead>
              <tbody>
                {activity.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-8" style={{ color: 'var(--text-3)' }}>
                      No activity yet.
                    </td>
                  </tr>
                )}
                {activity.map((u, i) => (
                  <tr key={u.user_id}>
                    <td>
                      <span style={{ color: i === 0 ? 'var(--amber)' : 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace', fontSize: 11 }}>
                        {i + 1}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                          style={{ background: 'var(--amber-muted)', color: 'var(--amber)' }}
                        >
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium" style={{ color: 'var(--text-1)' }}>{u.name}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-2)' }}>{u.article_count}</td>
                    <td style={{ color: 'var(--text-2)' }}>{u.comment_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
