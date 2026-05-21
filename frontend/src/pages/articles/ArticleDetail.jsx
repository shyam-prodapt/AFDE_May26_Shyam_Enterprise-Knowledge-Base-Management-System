import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Edit, Trash2, Send, Archive, Star, Bookmark, MessageSquare, ChevronLeft, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { getArticle, deleteArticle, submitArticle, archiveArticle } from '../../api/articles'
import { getComments, addComment } from '../../api/comments'
import { rateArticle, getArticleRating } from '../../api/ratings'
import { addBookmark, removeBookmark, getBookmarks } from '../../api/bookmarks'
import { useAuth } from '../../context/AuthContext'
import StatusBadge from '../../components/StatusBadge'
import Spinner from '../../components/Spinner'

function CommentItem({ c, depth = 0 }) {
  return (
    <div style={depth > 0 ? { marginLeft: 24, borderLeft: '2px solid var(--border-subtle)', paddingLeft: 16 } : {}}>
      <div className="flex gap-3 py-3.5">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
          style={{ background: 'var(--amber-muted)', color: 'var(--amber)' }}
        >
          {c.user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium" style={{ color: 'var(--text-1)' }}>{c.user?.name}</span>
            <span className="text-xs" style={{ color: 'var(--text-3)' }}>
              {new Date(c.created_at).toLocaleDateString()}
            </span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>{c.content}</p>
        </div>
      </div>
      {c.replies?.map(r => <CommentItem key={r.id} c={r} depth={depth + 1} />)}
    </div>
  )
}

export default function ArticleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, canWrite } = useAuth()
  const [article, setArticle] = useState(null)
  const [comments, setComments] = useState([])
  const [rating, setRating] = useState(null)
  const [bookmarked, setBookmarked] = useState(false)
  const [hoverStar, setHoverStar] = useState(0)
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)

  const reload = () => getArticle(id).then(r => setArticle(r.data))

  useEffect(() => {
    const load = async () => {
      try {
        const [artRes, commRes, ratingRes, bmRes] = await Promise.all([
          getArticle(id),
          getComments(id),
          getArticleRating(id),
          getBookmarks(),
        ])
        setArticle(artRes.data)
        setComments(commRes.data)
        setRating(ratingRes.data)
        setBookmarked(bmRes.data.some(a => a.id === parseInt(id)))
      } catch {
        toast.error('Article not found')
        navigate('/articles')
      } finally { setLoading(false) }
    }
    load()
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this article permanently?')) return
    await deleteArticle(id)
    toast.success('Article deleted')
    navigate('/articles')
  }

  const handleSubmit = async () => { await submitArticle(id); toast.success('Submitted for review'); reload() }
  const handleArchive = async () => { await archiveArticle(id); toast.success('Article archived'); reload() }
  const handleRate = async (score) => {
    await rateArticle(id, score)
    const r = await getArticleRating(id)
    setRating(r.data)
  }
  const handleBookmark = async () => {
    if (bookmarked) { await removeBookmark(id); setBookmarked(false); toast.success('Bookmark removed') }
    else { await addBookmark(id); setBookmarked(true); toast.success('Bookmarked!') }
  }
  const handleComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    await addComment(id, { content: newComment })
    setNewComment('')
    const r = await getComments(id)
    setComments(r.data)
  }

  if (loading) return <Spinner />
  if (!article) return null

  const isOwner = user?.id === article.author?.id
  const canEdit = canWrite && (isOwner || user?.role?.name === 'admin')
  const avgScore = rating?.avg_score || 0

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Back */}
      <Link
        to="/articles"
        className="inline-flex items-center gap-1.5 text-sm transition-colors"
        style={{ color: 'var(--text-3)' }}
        onMouseEnter={e => e.currentTarget.style.color = 'var(--amber)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
      >
        <ChevronLeft size={15} /> Back to Articles
      </Link>

      {/* Header card */}
      <div
        className="rounded-xl p-6"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-start justify-between gap-4 mb-5 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <StatusBadge status={article.status} />
              {article.category && (
                <span
                  className="badge"
                  style={{ background: 'var(--blue-bg)', color: 'var(--blue)', border: '1px solid #0E2840' }}
                >
                  {article.category.name}
                </span>
              )}
            </div>
            <h1
              className="text-2xl font-semibold leading-tight mb-2"
              style={{ fontFamily: '"Playfair Display", serif', color: 'var(--text-1)', letterSpacing: '-0.02em' }}
            >
              {article.title}
            </h1>
            {article.description && (
              <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text-3)' }}>
                {article.description}
              </p>
            )}
            <div className="flex items-center gap-4 text-xs flex-wrap" style={{ color: 'var(--text-3)' }}>
              <span>
                By <strong style={{ color: 'var(--text-2)' }}>{article.author?.name}</strong>
              </span>
              <span>{new Date(article.created_at).toLocaleDateString()}</span>
              <span className="flex items-center gap-1">
                <Eye size={12} /> {article.view_count} views
              </span>
              {avgScore > 0 && (
                <span className="flex items-center gap-1" style={{ color: 'var(--yellow)' }}>
                  <Star size={11} fill="currentColor" />
                  {Number(avgScore).toFixed(1)} ({rating.total_ratings})
                </span>
              )}
            </div>

            {article.tags?.length > 0 && (
              <div className="flex gap-1.5 flex-wrap mt-3">
                {article.tags.map(t => (
                  <span
                    key={t.id}
                    className="badge"
                    style={{ background: 'var(--elevated)', color: 'var(--text-3)', border: '1px solid var(--border)' }}
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-wrap justify-end shrink-0">
            {article.status === 'approved' && (
              <button
                onClick={handleBookmark}
                className="btn-secondary py-1.5"
                style={bookmarked ? { color: 'var(--yellow)', borderColor: 'var(--yellow-bg)' } : {}}
              >
                <Bookmark size={14} fill={bookmarked ? 'currentColor' : 'none'} />
                {bookmarked ? 'Saved' : 'Save'}
              </button>
            )}
            {canEdit && article.status === 'draft' && (
              <>
                <Link to={`/articles/${id}/edit`} className="btn-secondary py-1.5">
                  <Edit size={14} /> Edit
                </Link>
                <button onClick={handleSubmit} className="btn-primary py-1.5">
                  <Send size={14} /> Submit
                </button>
              </>
            )}
            {canEdit && article.status === 'approved' && (
              <button onClick={handleArchive} className="btn-secondary py-1.5">
                <Archive size={14} /> Archive
              </button>
            )}
            {canEdit && (
              <button onClick={handleDelete} className="btn-danger py-1.5">
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div
          className="pt-5 mt-5 text-sm leading-relaxed whitespace-pre-wrap"
          style={{ borderTop: '1px solid var(--border-subtle)', color: 'var(--text-2)' }}
        >
          {article.content}
        </div>
      </div>

      {/* Rating */}
      {article.status === 'approved' && (
        <div
          className="rounded-xl px-5 py-4 flex items-center gap-4"
          style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
        >
          <span className="text-sm" style={{ color: 'var(--text-2)' }}>Rate this article</span>
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map(s => (
              <button
                key={s}
                onClick={() => handleRate(s)}
                onMouseEnter={() => setHoverStar(s)}
                onMouseLeave={() => setHoverStar(0)}
                className="transition-transform hover:scale-110 text-xl leading-none"
                style={{ color: s <= (hoverStar || Math.round(avgScore)) ? 'var(--yellow)' : 'var(--border)' }}
              >
                ★
              </button>
            ))}
          </div>
          {avgScore > 0 && (
            <span className="text-xs ml-1" style={{ color: 'var(--text-3)' }}>
              {Number(avgScore).toFixed(1)} avg from {rating.total_ratings} ratings
            </span>
          )}
        </div>
      )}

      {/* Comments */}
      <div
        className="rounded-xl"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)' }}
      >
        <div
          className="px-5 py-4"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <h2 className="section-title flex items-center gap-2">
            <MessageSquare size={16} style={{ color: 'var(--blue)' }} />
            Comments
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{ background: 'var(--elevated)', color: 'var(--text-3)', fontFamily: '"JetBrains Mono", monospace' }}
            >
              {comments.length}
            </span>
          </h2>
        </div>

        <div className="p-5">
          <form onSubmit={handleComment} className="flex gap-3 mb-5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-1"
              style={{ background: 'var(--amber-muted)', color: 'var(--amber)' }}
            >
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 flex gap-2">
              <input
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                placeholder="Write a comment…"
                className="input flex-1"
              />
              <button type="submit" className="btn-primary shrink-0">Post</button>
            </div>
          </form>

          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {comments.length === 0 && (
              <p className="text-sm py-4 text-center" style={{ color: 'var(--text-3)' }}>
                No comments yet. Be the first!
              </p>
            )}
            {comments.map(c => <CommentItem key={c.id} c={c} />)}
          </div>
        </div>
      </div>
    </div>
  )
}
