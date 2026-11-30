import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, useApi } from '../api.js';
import { useAuth } from '../auth.jsx';
import { DriveMeta, Media, PostByline, ShareButton, VoteButton } from '../components/PostCard.jsx';
import ReportButton from '../components/ReportButton.jsx';
import { Avatar, ErrorBox, Loader, LoginPrompt } from '../components/ui.jsx';
import { paragraphs, timeAgo } from '../utils.js';

export default function PostPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const { data, error, loading, reload, setData } = useApi(`/posts/${id}`, user?.id);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (data && hash === '#comments') document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' });
  }, [data, hash]);

  if (loading && !data) return <div className="container page narrow"><Loader /></div>;
  if (error) return <div className="container page narrow"><ErrorBox error={error} onRetry={reload} /></div>;
  const { post, comments } = data;

  const addComment = (comment) => setData((s) => {
    if (!comment.parentId) return { ...s, comments: [...s.comments, { ...comment, replies: [] }] };
    return { ...s, comments: s.comments.map((c) => (c.id === comment.parentId ? { ...c, replies: [...c.replies, comment] } : c)) };
  });
  const removeComment = (cid) => setData((s) => ({
    ...s,
    comments: s.comments.map((c) => (c.id === cid ? { ...c, deleted: true, body: '', author: null }
      : { ...c, replies: c.replies.map((r) => (r.id === cid ? { ...r, deleted: true, body: '', author: null } : r)) })),
  }));
  const total = comments.reduce((n, c) => n + (c.deleted ? 0 : 1) + c.replies.filter((r) => !r.deleted).length, 0);

  return (
    <section className="container page narrow">
      <Link to="/" className="back-link">← Back to feed</Link>
      <article className="post-full card">
        <PostByline post={post} />
        <h1>{post.title}</h1>
        <DriveMeta drive={post.drive} />
        {post.body && <div className="post-body">{paragraphs(post.body).map((p, i) => <p key={i}>{p}</p>)}</div>}
        <Media post={post} full />
        <div className="actions">
          <VoteButton post={post} onChange={(patch) => setData((s) => ({ ...s, post: { ...s.post, ...patch } }))} />
          <a href="#comments" className="action">💬 {total}</a>
          <ShareButton post={post} />
          {!post.mine && <ReportButton type="post" id={post.id} />}
          {post.mine && !confirmDelete && <button className="action subtle" onClick={() => setConfirmDelete(true)}>🗑 Delete</button>}
          {post.mine && confirmDelete && (
            <span className="confirm">
              Delete this post?
              <button className="btn sm danger" onClick={async () => { await api(`/posts/${post.id}`, { method: 'DELETE' }); navigate('/'); }}>Delete</button>
              <button className="btn ghost sm" onClick={() => setConfirmDelete(false)}>Keep</button>
            </span>
          )}
        </div>
      </article>

      {post.author.username && !post.mine && (
        <div className="author-box card">
          <Avatar user={post.author} size={44} />
          <div>
            <b>{post.author.displayName}</b>
            <p className="muted small">{[post.author.car, post.author.city].filter(Boolean).join(' · ') || 'VibeMetrics member'}</p>
          </div>
          <Link to={`/u/${post.author.username}`} className="btn ghost sm">View profile & chat</Link>
        </div>
      )}

      <section id="comments" className="comments">
        <h2>{total} {total === 1 ? 'comment' : 'comments'}</h2>
        {user ? <CommentForm postId={post.id} onAdded={addComment} /> : <LoginPrompt action="comment" />}
        {comments.length === 0 && <p className="muted">No comments yet. Start the conversation.</p>}
        <div className="comment-list">
          {comments.map((c) => (
            <Comment key={c.id} c={c} postId={post.id} onAdded={addComment} onDeleted={removeComment}>
              {c.replies.length > 0 && (
                <div className="replies">
                  {c.replies.map((r) => <Comment key={r.id} c={r} postId={post.id} parentId={c.id} onAdded={addComment} onDeleted={removeComment} />)}
                </div>
              )}
            </Comment>
          ))}
        </div>
      </section>
    </section>
  );
}

function Comment({ c, postId, parentId, onAdded, onDeleted, children }) {
  const { user } = useAuth();
  const [replying, setReplying] = useState(false);
  return (
    <div className="comment">
      {c.deleted ? (
        <p className="muted deleted">[comment deleted]</p>
      ) : (
        <>
          <div className="comment-head">
            <Avatar user={c.author} size={26} />
            {c.author.username ? <Link to={`/u/${c.author.username}`}><b>{c.author.displayName}</b></Link> : <b>{c.author.displayName}</b>}
            {c.author.car && <span className="car-chip">{c.author.car}</span>}
            <span className="muted small">{timeAgo(c.createdAt)}</span>
          </div>
          <div className="comment-body">{paragraphs(c.body).map((p, i) => <p key={i}>{p}</p>)}</div>
          <div className="comment-actions">
            {user && <button className="action subtle" onClick={() => setReplying((r) => !r)}>↩ Reply</button>}
            {c.mine && <button className="action subtle" onClick={async () => { await api(`/comments/${c.id}`, { method: 'DELETE' }); onDeleted(c.id); }}>Delete</button>}
            {user && !c.mine && <ReportButton type="comment" id={c.id} />}
          </div>
          {replying && (
            <CommentForm
              postId={postId}
              parentId={parentId || c.id}
              autoFocus
              placeholder={`Reply to ${c.author.displayName}…`}
              onAdded={(x) => { onAdded(x); setReplying(false); }}
            />
          )}
        </>
      )}
      {children}
    </div>
  );
}

function CommentForm({ postId, parentId, onAdded, placeholder = 'What do you think?', autoFocus }) {
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <form
      className="comment-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!body.trim()) return;
        setBusy(true); setError('');
        try {
          const d = await api(`/posts/${postId}/comments`, { method: 'POST', body: { body, parentId } });
          onAdded(d.comment);
          setBody('');
        } catch (err) { setError(err.message); } finally { setBusy(false); }
      }}
    >
      <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder={placeholder} rows={parentId ? 2 : 3} maxLength={3000} autoFocus={autoFocus} />
      {error && <p className="field-error">{error}</p>}
      <button className="btn sm" disabled={busy || !body.trim()}>{busy ? 'Posting…' : parentId ? 'Reply' : 'Comment'}</button>
    </form>
  );
}
