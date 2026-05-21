import { useEffect, useState } from 'react'
import { Plus, Trash2, Tag } from 'lucide-react'
import toast from 'react-hot-toast'
import { getTags, createTag, deleteTag } from '../api/tags'
import Spinner from '../components/Spinner'

export default function TagsPage() {
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [newTag, setNewTag] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => getTags().then(r => setTags(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newTag.trim()) return
    setSaving(true)
    try {
      await createTag({ name: newTag.trim() })
      toast.success('Tag created')
      setNewTag('')
      load()
    } catch (err) { toast.error(err.response?.data?.detail || 'Tag exists') }
    finally { setSaving(false) }
  }

  const handleDelete = async (tag) => {
    if (!confirm(`Delete tag "${tag.name}"?`)) return
    await deleteTag(tag.id)
    toast.success('Tag deleted')
    load()
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="page-title flex items-center gap-2.5">
        <Tag size={22} style={{ color: 'var(--amber)' }} /> Tags
      </h1>

      <div
        className="rounded-xl p-5"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
      >
        <form onSubmit={handleCreate} className="flex gap-3 mb-5">
          <input
            value={newTag}
            onChange={e => setNewTag(e.target.value)}
            className="input flex-1"
            placeholder="New tag name…"
          />
          <button type="submit" disabled={saving} className="btn-primary shrink-0">
            <Plus size={15} /> {saving ? 'Adding…' : 'Add Tag'}
          </button>
        </form>

        {tags.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>No tags yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {tags.map(t => (
              <div
                key={t.id}
                className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm"
                style={{ background: 'var(--elevated)', color: 'var(--text-2)', border: '1px solid var(--border)' }}
              >
                <span>{t.name}</span>
                <button
                  onClick={() => handleDelete(t)}
                  className="transition-colors ml-0.5"
                  style={{ color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                >
                  <Trash2 size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
