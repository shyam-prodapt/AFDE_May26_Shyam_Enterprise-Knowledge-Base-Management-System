import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Save, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { createArticle, updateArticle, getArticle } from '../../api/articles'
import { getCategories } from '../../api/categories'
import { getTags, createTag } from '../../api/tags'
import Spinner from '../../components/Spinner'

export default function ArticleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form, setForm] = useState({ title: '', description: '', content: '', category_id: '', tag_ids: [] })
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [newTag, setNewTag] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([getCategories(), getTags()]).then(([cats, tgs]) => {
      setCategories(cats.data)
      setTags(tgs.data)
    })
    if (isEdit) {
      getArticle(id).then(r => {
        const a = r.data
        setForm({
          title: a.title,
          description: a.description || '',
          content: a.content,
          category_id: a.category?.id || '',
          tag_ids: a.tags?.map(t => t.id) || [],
        })
      }).finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const toggleTag = (tagId) => {
    setForm(f => ({
      ...f,
      tag_ids: f.tag_ids.includes(tagId) ? f.tag_ids.filter(t => t !== tagId) : [...f.tag_ids, tagId],
    }))
  }

  const addNewTag = async (e) => {
    e.preventDefault()
    if (!newTag.trim()) return
    try {
      const r = await createTag({ name: newTag.trim() })
      setTags(ts => [...ts, r.data])
      setForm(f => ({ ...f, tag_ids: [...f.tag_ids, r.data.id] }))
      setNewTag('')
    } catch { toast.error('Tag already exists or error') }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, category_id: form.category_id || null }
    try {
      if (isEdit) {
        await updateArticle(id, payload)
        toast.success('Article updated')
        navigate(`/articles/${id}`)
      } else {
        const r = await createArticle(payload)
        toast.success('Article created as draft')
        navigate(`/articles/${r.data.id}`)
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Save failed')
    } finally { setSaving(false) }
  }

  if (loading) return <Spinner />

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm transition-colors"
        style={{ color: 'var(--text-3)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--amber)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
      >
        <ChevronLeft size={15} /> Back
      </button>

      <h1 className="page-title">{isEdit ? 'Edit Article' : 'New Article'}</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Meta */}
        <div
          className="rounded-xl p-5 space-y-4"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <div>
            <label className="label">Title *</label>
            <input
              required
              className="input"
              placeholder="Article title"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Description</label>
            <input
              className="input"
              placeholder="Brief summary shown in lists"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="label">Category</label>
            <select
              className="input"
              value={form.category_id}
              onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
            >
              <option value="">— No category —</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {/* Content */}
        <div
          className="rounded-xl p-5"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <label className="label">Content *</label>
          <textarea
            required
            rows={18}
            className="input resize-y leading-relaxed"
            style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13 }}
            placeholder="Write your article content here…"
            value={form.content}
            onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
          />
        </div>

        {/* Tags */}
        <div
          className="rounded-xl p-5"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <label className="label">Tags</label>
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.length === 0 && (
              <span className="text-sm" style={{ color: 'var(--text-3)' }}>No tags yet — create one below.</span>
            )}
            {tags.map(t => {
              const active = form.tag_ids.includes(t.id)
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleTag(t.id)}
                  className="badge cursor-pointer transition-all"
                  style={{
                    background: active ? 'var(--amber-glow)' : 'var(--elevated)',
                    color: active ? 'var(--amber)' : 'var(--text-3)',
                    border: `1px solid ${active ? 'var(--amber-muted)' : 'var(--border)'}`,
                  }}
                >
                  {t.name}
                </button>
              )
            })}
          </div>
          <form onSubmit={addNewTag} className="flex gap-2">
            <input
              value={newTag}
              onChange={e => setNewTag(e.target.value)}
              className="input flex-1"
              placeholder="Create new tag…"
            />
            <button type="submit" className="btn-secondary shrink-0">
              <Plus size={14} /> Add
            </button>
          </form>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            <Save size={14} /> {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Draft'}
          </button>
        </div>
      </form>
    </div>
  )
}
