import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, useApi, useMeta } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useRealtime } from '../realtime.jsx';
import PostCard from '../components/PostCard.jsx';
import ReportButton from '../components/ReportButton.jsx';
import { Avatar, ErrorBox, Field, Loader } from '../components/ui.jsx';
import { formatDate } from '../utils.js';

export default function Profile() {
  const { username } = useParams();
  const { user, setUser } = useAuth();
  const meta = useMeta();
  const profile = useApi(`/users/${username}`, user?.id);
  const posts = useApi(`/posts?author=${username}&sort=new`, user?.id);
  const [editing, setEditing] = useState(false);

  if (profile.loading && !profile.data) return <div className="container page narrow"><Loader /></div>;
  if (profile.error) return <div className="container page narrow"><ErrorBox error={profile.error} onRetry={profile.reload} /></div>;
  const { user: member, stats, relation } = profile.data;
  const isMe = relation.status === 'self';
  const fav = meta?.topics.find((t) => t.id === stats.favTopic);

  return (
    <section className="container page narrow">
      <header className="profile-head card">
        <Avatar user={member} size={84} />
        <div className="profile-info">
          <h1>{member.displayName} {member.sample && <span className="sample-tag">Sample</span>}</h1>
          <p className="muted">@{member.username}{member.city ? ` · ${member.city}` : ''} · joined {formatDate(member.createdAt)}</p>
          {member.car && <p><span className="car-chip big">🚗 {member.car}</span></p>}
          {member.bio && <p className="bio">{member.bio}</p>}
          {!isMe && <ChatAction member={member} relation={relation} onChange={profile.reload} />}
        </div>
        {isMe && !editing && <button className="btn ghost sm" onClick={() => setEditing(true)}>Edit profile</button>}
      </header>

      <div className="stat-row">
        <div className="card"><b>{stats.posts}</b><span>posts</span></div>
        <div className="card"><b>{stats.upvotes}</b><span>upvotes received</span></div>
        <div className="card"><b>{stats.comments}</b><span>comments</span></div>
        <div className="card"><b>{fav ? fav.name : '—'}</b><span>favourite topic</span></div>
      </div>

      {isMe && editing && (
        <EditProfile
          me={member}
          onCancel={() => setEditing(false)}
          onSaved={(u) => { setUser(u); profile.setData((d) => ({ ...d, user: u })); setEditing(false); }}
        />
      )}

      {isMe && (
        <div className="wrapped-teaser card">
          <span className="eyebrow">Coming soon</span>
          <b>Your VibeMetrics Wrapped 🎁</b>
          <p className="muted small">Every drive you share, playlist you post and upvote you earn counts towards your year on the road.</p>
        </div>
      )}

      <h2 className="section-title">{isMe ? 'Your posts' : `Posts by ${member.displayName}`}</h2>
      {posts.loading && !posts.data && <Loader />}
      {posts.data?.posts.length === 0 && (
        <p className="muted">{isMe ? <>You haven’t posted yet. <Link to="/submit" className="link">Create your first post →</Link></> : 'Nothing posted yet.'}</p>
      )}
      <div className="feed">
        {posts.data?.posts.map((p) => (
          <PostCard key={p.id} post={p} onChange={(np) => posts.setData((s) => ({ ...s, posts: s.posts.map((x) => (x.id === np.id ? np : x)) }))} />
        ))}
      </div>
    </section>
  );
}

function ChatAction({ member, relation, onChange }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshCounts } = useRealtime();
  const [composing, setComposing] = useState(false);
  const [intro, setIntro] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmBlock, setConfirmBlock] = useState(false);

  const call = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); onChange(); refreshCounts(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  const block = () => call(() => api(`/users/${member.username}/block`, { method: 'POST' }));
  const s = relation.status;

  if (s === 'anonymous') {
    return <div className="chat-action"><Link to="/login" state={{ from: location.pathname }} className="btn sm">Log in to chat</Link></div>;
  }
  if (s === 'blocked-by-me') {
    return (
      <div className="chat-action">
        <span className="muted small">You blocked this member. They can’t see your posts or contact you.</span>
        <button className="btn ghost sm" disabled={busy} onClick={() => call(() => api(`/users/${member.username}/block`, { method: 'DELETE' }))}>Unblock</button>
      </div>
    );
  }
  if (s === 'unavailable') return null;

  return (
    <div className="chat-action">
      <div className="chat-action-row">
        {s === 'connected' && <button className="btn sm" onClick={() => navigate(`/messages/${relation.connectionId}`)}>💬 Message</button>}
        {s === 'pending-in' && <Link to="/messages" className="btn sm">They sent you a request — respond</Link>}
        {s === 'pending-out' && (
          <>
            <span className="pill-status">⏳ Request sent</span>
            <button className="action subtle" disabled={busy} onClick={() => call(() => api(`/connections/${relation.connectionId}/cancel`, { method: 'POST' }))}>Cancel</button>
          </>
        )}
        {s === 'declined' && <span className="pill-status">Request not accepted</span>}
        {s === 'none' && !composing && <button className="btn sm" onClick={() => setComposing(true)}>👋 Request to chat</button>}

        {!confirmBlock && <button className="action subtle" onClick={() => setConfirmBlock(true)}>Block</button>}
        {confirmBlock && (
          <span className="confirm">
            Block {member.displayName}?
            <button className="btn sm danger" disabled={busy} onClick={block}>Block</button>
            <button className="btn ghost sm" onClick={() => setConfirmBlock(false)}>No</button>
          </span>
        )}
        <ReportButton type="user" id={member.id} />
      </div>

      {s === 'none' && composing && (
        <form
          className="request-form"
          onSubmit={(e) => { e.preventDefault(); call(async () => { await api('/connections', { method: 'POST', body: { username: member.username, intro } }); setComposing(false); setIntro(''); }); }}
        >
          <Field label={`Introduce yourself to ${member.displayName}`} hint="They’ll see this with your request. You can chat once they accept.">
            <textarea rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} maxLength={300} minLength={5} required autoFocus
              placeholder="Hi! Saw your post about the Spiti drive — I'm planning the same route in June. Could I ask a few questions?" />
          </Field>
          <div className="form-actions">
            <button type="button" className="btn ghost sm" onClick={() => setComposing(false)}>Cancel</button>
            <button className="btn sm" disabled={busy || intro.trim().length < 5}>Send request</button>
          </div>
        </form>
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

function EditProfile({ me, onCancel, onSaved }) {
  const [form, setForm] = useState({ displayName: me.displayName || '', car: me.car || '', city: me.city || '', bio: me.bio || '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <form
      className="form card"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true); setError('');
        try { onSaved((await api('/auth/me', { method: 'PATCH', body: form })).user); } catch (err) { setError(err.message); setBusy(false); }
      }}
    >
      <div className="row">
        <Field label="Display name"><input value={form.displayName} onChange={set('displayName')} maxLength={40} /></Field>
        <Field label="City"><input value={form.city} onChange={set('city')} maxLength={40} /></Field>
      </div>
      <Field label="Your car"><input value={form.car} onChange={set('car')} maxLength={60} /></Field>
      <Field label="Bio" hint={`${form.bio.length}/280`}><textarea rows={3} value={form.bio} onChange={set('bio')} maxLength={280} /></Field>
      {error && <p className="field-error">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}
