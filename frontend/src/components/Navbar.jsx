import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, LogOut, ChevronDown, Command } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const roleColors = {
  admin:    { bg: 'var(--purple-bg)', color: 'var(--purple)' },
  author:   { bg: 'var(--blue-bg)',   color: 'var(--blue)'   },
  reviewer: { bg: 'var(--yellow-bg)', color: 'var(--yellow)' },
  employee: { bg: 'var(--green-bg)',  color: 'var(--green)'  },
}

export default function Navbar() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [focused, setFocused] = useState(false)
  const dropRef = useRef(null)

  const handleSearch = (e) => {
    e.preventDefault()
    if (q.trim()) { navigate(`/search?q=${encodeURIComponent(q.trim())}`); setQ('') }
  }

  const handleSignOut = () => { signOut(); navigate('/login') }

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const role = user?.role?.name
  const roleStyle = roleColors[role] || { bg: 'var(--elevated)', color: 'var(--text-3)' }

  return (
    <header
      className="h-14 flex items-center px-5 gap-4 sticky top-0 z-20"
      style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border-subtle)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-sm">
        <div
          className="relative flex items-center rounded-lg transition-all duration-200"
          style={{
            background: focused ? 'var(--elevated)' : 'var(--base)',
            border: `1px solid ${focused ? 'var(--amber-dim)' : 'var(--border-subtle)'}`,
            boxShadow: focused ? '0 0 0 3px var(--amber-glow)' : 'none',
          }}
        >
          <Search size={14} style={{ color: focused ? 'var(--amber)' : 'var(--text-3)', marginLeft: 10, flexShrink: 0 }} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Quick search…"
            className="flex-1 bg-transparent px-2.5 py-1.5 text-sm focus:outline-none"
            style={{ color: 'var(--text-1)', fontFamily: '"DM Sans", sans-serif' }}
          />
          <kbd
            className="hidden sm:flex items-center gap-0.5 mr-2 px-1.5 py-0.5 rounded text-[10px]"
            style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              color: 'var(--text-3)',
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            <Command size={9} /> K
          </kbd>
        </div>
      </form>

      {/* Divider */}
      <div className="h-5 w-px" style={{ background: 'var(--border-subtle)' }} />

      {/* User menu */}
      <div className="relative" ref={dropRef}>
        <button
          onClick={() => setOpen(o => !o)}
          className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg transition-all duration-150"
          style={{
            background: open ? 'var(--elevated)' : 'transparent',
            border: `1px solid ${open ? 'var(--border)' : 'transparent'}`,
          }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: 'var(--amber-muted)', color: 'var(--amber)' }}
          >
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-medium leading-none mb-0.5" style={{ color: 'var(--text-1)' }}>
              {user?.name}
            </div>
            <span
              className="text-[9px] uppercase tracking-widest px-1.5 py-0.5 rounded"
              style={{ background: roleStyle.bg, color: roleStyle.color, fontFamily: '"JetBrains Mono", monospace' }}
            >
              {role}
            </span>
          </div>
          <ChevronDown
            size={13}
            style={{
              color: 'var(--text-3)',
              transform: open ? 'rotate(180deg)' : 'rotate(0)',
              transition: 'transform 0.2s',
            }}
          />
        </button>

        {open && (
          <div
            className="absolute right-0 top-11 w-44 rounded-xl py-1.5 z-50"
            style={{
              background: 'var(--elevated)',
              border: '1px solid var(--border)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
            }}
          >
            <div className="px-3 py-2 mb-1" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="text-xs font-medium truncate" style={{ color: 'var(--text-1)' }}>{user?.name}</div>
              <div className="text-[10px] truncate mt-0.5" style={{ color: 'var(--text-3)' }}>{user?.email}</div>
            </div>
            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs transition-colors"
              style={{ color: 'var(--red)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--red-bg)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
