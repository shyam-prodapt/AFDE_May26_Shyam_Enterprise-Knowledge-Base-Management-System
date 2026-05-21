import { useEffect, useState } from 'react'
import { Plus, Edit, Trash2, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import { getCategoryTree, createCategory, updateCategory, deleteCategory } from '../../api/categories'
import Spinner from '../../components/Spinner'

function CategoryRow({ cat, depth = 0, onEdit, onDelete }) {
  return (
    <>
      <tr>
        <td>
          <div className="flex items-center gap-2" style={{ paddingLeft: `${depth * 20}px` }}>
            {depth > 0 && <ChevronRight size={11} style={{ color: 'var(--text-3)', flexShrink: 0 }} />}
            <span className="font-medium" style={{ color: 'var(--text-1)' }}>{cat.name}</span>
          </div>
        </td>
        <td style={{ color: 'var(--text-3)' }}>{cat.description || '—'}</td>
        <td>
          <span
            className="text-xs"
            style={{ color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}
          >
            {cat.children?.length ?? 0}
          </span>
        </td>
        <td>
          <div className="flex gap-1.5">
            <button
              onClick={() => onEdit(cat)}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-3)', background: 'transparent' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--elevated)'; e.currentTarget.style.color = 'var(--amber)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)' }}
            >
              <Edit size={13} />
            </button>
            <button
              onClick={() => onDelete(cat)}
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: 'var(--text-3)', background: 'transparent' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'var(--red-bg)'; e.currentTarget.style.color = 'var(--red)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)' }}
            >
              <Trash2 size={13} />
            </button>
          </div>
        </td>
      </tr>
      {cat.children?.map(child => (
        <CategoryRow key={child.id} cat={child} depth={depth + 1} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </>
  )
}

export default function CategoryManagement() {
  const [tree, setTree] = useState([])
  const [flat, setFlat] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', parent_id: '' })
  const [saving, setSaving] = useState(false)

  const load = () => getCategoryTree().then(r => {
    setTree(r.data)
    const flatten = (nodes, acc = []) => { nodes.forEach(n => { acc.push(n); flatten(n.children || [], acc) }); return acc }
    setFlat(flatten(r.data))
  }).finally(() => setLoading(false))

  useEffect(() => { load() }, [])

  const openCreate = () => { setForm({ name: '', description: '', parent_id: '' }); setModal({ mode: 'create' }) }
  const openEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description || '', parent_id: cat.parent_id || '' })
    setModal({ mode: 'edit', id: cat.id })
  }

  const handleDelete = async (cat) => {
    if (!confirm(`Delete "${cat.name}"? This may affect articles in this category.`)) return
    await deleteCategory(cat.id)
    toast.success('Category deleted')
    load()
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = { name: form.name, description: form.description || null, parent_id: form.parent_id || null }
    try {
      if (modal.mode === 'create') await createCategory(payload)
      else await updateCategory(modal.id, payload)
      toast.success(`Category ${modal.mode === 'create' ? 'created' : 'updated'}`)
      setModal(null)
      load()
    } catch (err) { toast.error(err.response?.data?.detail || 'Error') }
    finally { setSaving(false) }
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Categories</h1>
        <button onClick={openCreate} className="btn-primary">
          <Plus size={15} /> New Category
        </button>
      </div>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Sub-categories</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tree.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-10" style={{ color: 'var(--text-3)' }}>
                  No categories yet.
                </td>
              </tr>
            )}
            {tree.map(cat => (
              <CategoryRow key={cat.id} cat={cat} onEdit={openEdit} onDelete={handleDelete} />
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 space-y-4"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <h3
              className="text-base font-semibold"
              style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
            >
              {modal.mode === 'create' ? 'New Category' : 'Edit Category'}
            </h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="label">Name *</label>
                <input
                  required
                  className="input"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <input
                  className="input"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                />
              </div>
              <div>
                <label className="label">Parent Category</label>
                <select
                  className="input"
                  value={form.parent_id}
                  onChange={e => setForm(f => ({ ...f, parent_id: e.target.value }))}
                >
                  <option value="">— Root level —</option>
                  {flat.filter(c => c.id !== modal.id).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-3 justify-end pt-1">
                <button type="button" onClick={() => setModal(null)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
