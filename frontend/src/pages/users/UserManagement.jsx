import { useEffect, useState } from 'react'
import { UserCheck, UserX, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { getUsers, toggleActive, resetPassword } from '../../api/users'
import Pagination from '../../components/Pagination'
import Spinner from '../../components/Spinner'

const roleStyle = {
  admin:    { bg: 'var(--purple-bg)', color: 'var(--purple)', border: '#2A1840' },
  author:   { bg: 'var(--blue-bg)',   color: 'var(--blue)',   border: '#0E2840' },
  reviewer: { bg: 'var(--yellow-bg)', color: 'var(--yellow)', border: '#3D2C08' },
  employee: { bg: 'var(--green-bg)',  color: 'var(--green)',  border: '#0E3020' },
}

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [meta, setMeta] = useState(null)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [resetModal, setResetModal] = useState(null)
  const [newPwd, setNewPwd] = useState('')

  const load = (p = 1) => {
    setLoading(true)
    getUsers({ page: p, per_page: 15 })
      .then(r => { setUsers(r.data); setMeta(null) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load(page) }, [page])

  const handleToggle = async (user) => {
    await toggleActive(user.id)
    toast.success(`${user.name} ${user.is_active ? 'deactivated' : 'activated'}`)
    load(page)
  }

  const handleReset = async (e) => {
    e.preventDefault()
    await resetPassword({ email: resetModal.email, new_password: newPwd })
    toast.success('Password reset successfully')
    setResetModal(null)
    setNewPwd('')
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5">
      <h1 className="page-title">User Management</h1>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-3)' }}>No users.</td>
              </tr>
            )}
            {users.map(u => {
              const rs = roleStyle[u.role.name] || roleStyle.employee
              return (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                        style={{ background: 'var(--amber-muted)', color: 'var(--amber)' }}
                      >
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium" style={{ color: 'var(--text-1)' }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-3)' }}>{u.email}</td>
                  <td>
                    <span
                      className="badge"
                      style={{ background: rs.bg, color: rs.color, border: `1px solid ${rs.border}` }}
                    >
                      {u.role.name}
                    </span>
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={u.is_active
                        ? { background: 'var(--green-bg)', color: 'var(--green)', border: '1px solid #0E3020' }
                        : { background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid #3D1414' }
                      }
                    >
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs" style={{ color: 'var(--text-3)' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleToggle(u)}
                        className="p-1.5 rounded-lg transition-colors text-xs"
                        style={{ background: 'transparent', color: u.is_active ? 'var(--red)' : 'var(--green)' }}
                        title={u.is_active ? 'Deactivate' : 'Activate'}
                        onMouseEnter={e => e.currentTarget.style.background = u.is_active ? 'var(--red-bg)' : 'var(--green-bg)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        {u.is_active ? <UserX size={13} /> : <UserCheck size={13} />}
                      </button>
                      <button
                        onClick={() => setResetModal(u)}
                        className="p-1.5 rounded-lg transition-colors"
                        style={{ background: 'transparent', color: 'var(--text-3)' }}
                        title="Reset password"
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--elevated)'; e.currentTarget.style.color = 'var(--amber)' }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)' }}
                      >
                        <KeyRound size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {resetModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-6 space-y-4"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <h3
              className="text-base font-semibold"
              style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
            >
              Reset Password — {resetModal.name}
            </h3>
            <form onSubmit={handleReset} className="space-y-3">
              <div>
                <label className="label">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  className="input"
                  value={newPwd}
                  onChange={e => setNewPwd(e.target.value)}
                  placeholder="Min. 8 characters"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button type="button" onClick={() => setResetModal(null)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Reset</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
