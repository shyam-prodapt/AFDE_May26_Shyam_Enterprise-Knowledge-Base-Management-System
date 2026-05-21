import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, XCircle, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import { getQueue, reviewArticle } from '../../api/approvals'
import Spinner from '../../components/Spinner'

export default function ApprovalQueue() {
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState(null)
  const [comment, setComment] = useState('')
  const [modal, setModal] = useState(null)

  const load = () => getQueue({ page: 1, per_page: 50 }).then(r => setQueue(r.data)).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const openModal = (articleId, action) => { setModal({ articleId, action }); setComment('') }
  const closeModal = () => { setModal(null); setComment('') }

  const handleReview = async () => {
    if (!modal) return
    setReviewing(modal.articleId)
    try {
      await reviewArticle(modal.articleId, { status: modal.action, comments: comment || undefined })
      toast.success(modal.action === 'approved' ? 'Article published!' : 'Article rejected.')
      closeModal()
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Review failed')
    } finally { setReviewing(null) }
  }

  if (loading) return <Spinner />

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Review Queue</h1>
        <span
          className="text-xs px-2.5 py-1 rounded-full"
          style={{
            background: queue.length > 0 ? 'var(--yellow-bg)' : 'var(--green-bg)',
            color: queue.length > 0 ? 'var(--yellow)' : 'var(--green)',
            fontFamily: '"JetBrains Mono", monospace',
            border: `1px solid ${queue.length > 0 ? '#3D2C08' : '#0E3020'}`,
          }}
        >
          {queue.length} pending
        </span>
      </div>

      {queue.length === 0 ? (
        <div
          className="rounded-xl py-16 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <CheckCircle size={36} className="mx-auto mb-3" style={{ color: 'var(--green)' }} />
          <p className="font-medium text-sm" style={{ color: 'var(--text-2)' }}>
            All caught up! No articles pending review.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {queue.map(item => (
            <div
              key={item.id}
              className="rounded-xl p-4 flex items-start gap-4"
              style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
            >
              <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: 'var(--yellow-bg)', border: '1px solid #3D2C08' }}>
                <Clock size={16} style={{ color: 'var(--yellow)' }} />
              </div>
              <div className="flex-1 min-w-0">
                <Link
                  to={`/articles/${item.article_id}`}
                  className="font-semibold text-sm transition-colors"
                  style={{ color: 'var(--amber)' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--amber)'}
                >
                  Article #{item.article_id}
                </Link>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-3)' }}>
                  Submitted {new Date(item.created_at).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => openModal(item.article_id, 'rejected')}
                  className="btn-danger py-1.5 text-xs"
                >
                  <XCircle size={13} /> Reject
                </button>
                <button
                  onClick={() => openModal(item.article_id, 'approved')}
                  className="btn-primary py-1.5 text-xs"
                >
                  <CheckCircle size={13} /> Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div
            className="w-full max-w-md rounded-2xl p-6 space-y-4"
            style={{ background: 'var(--elevated)', border: '1px solid var(--border)' }}
          >
            <h3
              className="text-base font-semibold"
              style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)' }}
            >
              {modal.action === 'approved' ? 'Approve Article' : 'Reject Article'}
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-3)' }}>
              {modal.action === 'approved'
                ? 'This will publish the article and make it visible to all users.'
                : 'This will send the article back to the author for revision.'}
            </p>
            <div>
              <label className="label">Review Comments (optional)</label>
              <textarea
                rows={3}
                className="input resize-none"
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Add feedback for the author…"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={closeModal} className="btn-secondary">Cancel</button>
              <button
                disabled={reviewing === modal.articleId}
                onClick={handleReview}
                className={modal.action === 'approved' ? 'btn-primary' : 'btn-danger'}
              >
                {reviewing ? 'Processing…' : `Confirm ${modal.action === 'approved' ? 'Approval' : 'Rejection'}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
