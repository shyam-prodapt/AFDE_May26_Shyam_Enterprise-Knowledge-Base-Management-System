import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, ArrowRight, PenLine, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { register } from '../api/auth'

const ROLES = [
  { id: 2, value: 'author',   label: 'Author',   desc: 'Create & manage articles', icon: PenLine },
  { id: 4, value: 'employee', label: 'Employee', desc: 'Read published content',   icon: Eye },
]

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role_id: 4 })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await register({ ...form, role_id: Number(form.role_id) })
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{ background: 'var(--base)' }}
    >
      {/* Ambient top glow */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(212,168,83,0.07) 0%, transparent 70%)' }}
      />

      <div className="w-full max-w-[420px] relative z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'var(--amber-glow)', border: '1px solid var(--amber-muted)' }}
          >
            <BookOpen size={22} style={{ color: 'var(--amber)' }} />
          </div>
          <h1
            className="text-2xl font-semibold"
            style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)', letterSpacing: '-0.02em' }}
          >
            Join Codex
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>Create your workspace account</p>
        </div>

        {/* Form card */}
        <div
          className="rounded-2xl p-6 space-y-4"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div>
            <label className="label">Full name</label>
            <input
              type="text"
              required
              className="input"
              placeholder="Jane Smith"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>

          <div>
            <label className="label">Work email</label>
            <input
              type="email"
              required
              className="input"
              placeholder="jane@company.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              minLength={8}
              className="input"
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>

          {/* Role selector */}
          <div>
            <label className="label">Role</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {ROLES.map(r => {
                const active = Number(form.role_id) === r.id
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, role_id: r.id }))}
                    className="flex flex-col items-start p-3 rounded-lg text-left transition-all duration-150"
                    style={{
                      background: active ? 'var(--amber-glow)' : 'var(--elevated)',
                      border: `1px solid ${active ? 'var(--amber-muted)' : 'var(--border)'}`,
                    }}
                  >
                    <r.icon size={14} style={{ color: active ? 'var(--amber)' : 'var(--text-3)', marginBottom: 4 }} />
                    <span className="text-xs font-semibold" style={{ color: active ? 'var(--amber)' : 'var(--text-1)' }}>
                      {r.label}
                    </span>
                    <span className="text-[10px] mt-0.5" style={{ color: 'var(--text-3)' }}>
                      {r.desc}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary w-full justify-center py-2.5"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                Creating account…
              </span>
            ) : (
              <span className="flex items-center gap-2">Create Account <ArrowRight size={15} /></span>
            )}
          </button>
        </div>

        <p className="mt-5 text-sm text-center" style={{ color: 'var(--text-3)' }}>
          Already have an account?{' '}
          <Link to="/login" className="link-amber font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
