import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, BookOpen, ArrowRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { login, getMe } from '../api/auth'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data: tokens } = await login(form)
      localStorage.setItem('access_token', tokens.access_token)
      const { data: user } = await getMe()
      signIn(tokens, user)
      toast.success(`Welcome back, ${user.name}!`)
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex"
      style={{ background: 'var(--base)' }}
    >
      {/* Left — decorative panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[42%] p-12 relative overflow-hidden"
        style={{ background: 'var(--surface)', borderRight: '1px solid var(--border-subtle)' }}
      >
        {/* Ambient glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 60% 50% at 30% 60%, rgba(212,168,83,0.08) 0%, transparent 70%)',
          }}
        />

        {/* Top — logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--amber-glow)', border: '1px solid var(--amber-muted)' }}
          >
            <BookOpen size={18} style={{ color: 'var(--amber)' }} />
          </div>
          <div>
            <div
              className="text-sm font-semibold"
              style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
            >
              Codex
            </div>
            <div
              className="text-[9px] uppercase tracking-widest"
              style={{ color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}
            >
              Knowledge Base
            </div>
          </div>
        </div>

        {/* Middle — headline */}
        <div className="relative z-10">
          <h1
            className="text-4xl font-semibold leading-tight mb-4"
            style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)', letterSpacing: '-0.03em' }}
          >
            Every answer,<br />
            <em style={{ color: 'var(--amber)' }}>instantly found.</em>
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-3)', maxWidth: 300 }}>
            Your organisation's collective knowledge, structured, searchable, and always within reach.
          </p>

          {/* Feature list */}
          <div className="mt-8 space-y-3">
            {['Role-based access control', 'Approval workflow & review queue', 'Full-text search & bookmarks'].map(f => (
              <div key={f} className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--amber)' }} />
                <span className="text-xs" style={{ color: 'var(--text-2)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom — quote */}
        <div
          className="relative z-10 p-4 rounded-xl"
          style={{ background: 'var(--elevated)', border: '1px solid var(--border-subtle)' }}
        >
          <p className="text-xs italic leading-relaxed" style={{ color: 'var(--text-2)', fontFamily: '"Playfair Display", serif' }}>
            "Knowledge is the most democratic source of power."
          </p>
          <p className="text-[10px] mt-2" style={{ color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}>
            — Alvin Toffler
          </p>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[360px]">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--amber-glow)', border: '1px solid var(--amber-muted)' }}
            >
              <BookOpen size={18} style={{ color: 'var(--amber)' }} />
            </div>
            <span style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)', fontSize: 16, fontWeight: 600 }}>
              Codex
            </span>
          </div>

          <h2
            className="text-2xl font-semibold mb-1"
            style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)', letterSpacing: '-0.02em' }}
          >
            Welcome back
          </h2>
          <p className="text-sm mb-8" style={{ color: 'var(--text-3)' }}>Sign in to your workspace</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                required
                className="input"
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  required
                  className="input pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                />
                <button
                  type="button"
                  onClick={() => setShow(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: 'var(--text-3)' }}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center py-2.5 mt-2 gap-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
                    style={{ borderTopColor: 'transparent' }}
                  />
                  Signing in…
                </span>
              ) : (
                <span className="flex items-center gap-2">Sign In <ArrowRight size={15} /></span>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <p className="text-sm text-center" style={{ color: 'var(--text-3)' }}>
              New to Codex?{' '}
              <Link to="/register" className="link-amber font-medium">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
