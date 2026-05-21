import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FileText, FolderOpen, Tag, Search,
  CheckSquare, Users, BarChart2, Bookmark, BookOpen,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const nav = [
  { to: '/',           label: 'Overview',       icon: LayoutDashboard, always: true },
  { to: '/articles',   label: 'Articles',        icon: FileText,        always: true },
  { to: '/search',     label: 'Search',          icon: Search,          always: true },
  { to: '/bookmarks',  label: 'Bookmarks',       icon: Bookmark,        always: true },
  { to: '/approvals',  label: 'Review Queue',    icon: CheckSquare,     roles: ['admin','reviewer'] },
  { to: '/categories', label: 'Categories',      icon: FolderOpen,      roles: ['admin'] },
  { to: '/tags',       label: 'Tags',            icon: Tag,             roles: ['admin','author'] },
  { to: '/users',      label: 'Users',           icon: Users,           roles: ['admin'] },
  { to: '/analytics',  label: 'Analytics',       icon: BarChart2,       roles: ['admin'] },
]

export default function Sidebar() {
  const { user } = useAuth()
  const role = user?.role?.name

  const visible = nav.filter(item =>
    item.always || (item.roles && item.roles.includes(role))
  )

  return (
    <aside
      className="w-56 shrink-0 flex flex-col min-h-screen"
      style={{
        background: 'var(--surface)',
        borderRight: '1px solid var(--border-subtle)',
      }}
    >
      {/* Logo */}
      <div className="px-5 py-6" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--amber-glow)', border: '1px solid var(--amber-muted)' }}
          >
            <BookOpen size={16} style={{ color: 'var(--amber)' }} />
          </div>
          <div>
            <div
              className="text-sm font-semibold tracking-tight"
              style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
            >
              Codex
            </div>
            <div className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}>
              Knowledge Base
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {visible.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 group ${
                isActive ? 'active-nav' : 'inactive-nav'
              }`
            }
            style={({ isActive }) => isActive
              ? {
                  background: 'var(--amber-glow)',
                  color: 'var(--amber)',
                  border: '1px solid var(--amber-muted)',
                }
              : {
                  color: 'var(--text-3)',
                  border: '1px solid transparent',
                }
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={15} style={{ color: isActive ? 'var(--amber)' : 'var(--text-3)' }} />
                <span className="font-medium" style={{ color: isActive ? 'var(--amber)' : 'var(--text-2)' }}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User footer */}
      <div className="px-3 py-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg" style={{ background: 'var(--elevated)' }}>
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: 'var(--amber-muted)', color: 'var(--amber)' }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium truncate" style={{ color: 'var(--text-1)' }}>{user?.name}</div>
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}>
              {user?.role?.name}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
