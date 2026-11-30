import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { api, useApi } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useRealtime, useSocketEvent } from '../realtime.jsx';
import ReportButton from '../components/ReportButton.jsx';
import { Avatar, ErrorBox, Loader, LoginPrompt } from '../components/ui.jsx';
import { formatTime, timeAgo } from '../utils.js';

export default function Messages() {
  const { id } = useParams();
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const { refreshCounts } = useRealtime();
  const { data, error, loading, reload } = useApi('/connections', user?.id);

  useSocketEvent('connections', reload);
  useSocketEvent('dm', reload);

  if (!ready) return null;
  if (!user) {
    return (
      <section className="container page narrow">
        <h1>Messages</h1>
        <LoginPrompt action="see your messages" />
      </section>
    );
  }

  const respond = async (cid, action) => {
    await api(`/connections/${cid}/${action}`, { method: 'POST' });
    reload();
    refreshCounts();
    if (action === 'accept') navigate(`/messages/${cid}`);
  };

  return (
    <section className={`container page messages-layout ${id ? 'has-active' : ''}`}>
      <aside className="inbox card">
        <h1>Messages</h1>
        {loading && !data && <Loader />}
        {error && <ErrorBox error={error} onRetry={reload} />}
        {data && (
          <>
            {data.incoming.length > 0 && (
              <section className="inbox-section">
                <h3>Chat requests <span className="badge-count">{data.incoming.length}</span></h3>
                {data.incoming.map((r) => (
                  <div key={r.id} className="request">
                    <div className="request-head">
                      <Avatar user={r.user} size={36} />
                      <div>
                        <Link to={`/u/${r.user.username}`}><b>{r.user.displayName}</b></Link>
                        <p className="muted small">{[r.user.car, r.user.city].filter(Boolean).join(' · ')} · {timeAgo(r.createdAt)}</p>
                      </div>
                    </div>
                    <p className="intro">“{r.intro}”</p>
                    <div className="request-actions">
                      <button className="btn sm" onClick={() => respond(r.id, 'accept')}>Accept</button>
                      <button className="btn ghost sm" onClick={() => respond(r.id, 'decline')}>Decline</button>
                    </div>
                  </div>
                ))}
                <p className="muted small">They can’t message you until you accept. Declining is private.</p>
              </section>
            )}

            <section className="inbox-section">
              <h3>Chats</h3>
              {data.chats.length === 0 && (
                <p className="muted small">No chats yet. Open someone’s profile from the feed and send them a chat request.</p>
              )}
              {data.chats.map((c) => (
                <NavLink key={c.id} to={`/messages/${c.id}`} className="chat-item">
                  <Avatar user={c.user} size={38} />
                  <div className="chat-item-text">
                    <div className="chat-item-top">
                      <b>{c.user.displayName}</b>
                      {c.lastMessage && <span className="muted small">{timeAgo(c.lastMessage.createdAt)}</span>}
                    </div>
                    <p className={`muted small ${c.unread ? 'unread' : ''}`}>
                      {c.lastMessage ? `${c.lastMessage.mine ? 'You: ' : ''}${c.lastMessage.body}` : 'Say hello 👋'}
                    </p>
                  </div>
                  {c.unread > 0 && <span className="badge-count">{c.unread}</span>}
                </NavLink>
              ))}
            </section>

            {data.outgoing.length > 0 && (
              <section className="inbox-section">
                <h3>Sent requests</h3>
                {data.outgoing.map((r) => (
                  <div key={r.id} className="sent-item">
                    <Avatar user={r.user} size={28} />
                    <span><b>{r.user.displayName}</b><span className="muted small"> · waiting</span></span>
                    <button className="action subtle" onClick={() => respond(r.id, 'cancel')}>Cancel</button>
                  </div>
                ))}
              </section>
            )}
          </>
        )}
      </aside>

      <div className="conversation card">
        {id ? <Conversation key={id} id={id} onChange={reload} /> : <EmptyPane />}
      </div>
    </section>
  );
}

function EmptyPane() {
  return (
    <div className="empty-pane">
      <div className="empty-icon" aria-hidden="true">💬</div>
      <h2>Your conversations</h2>
      <p className="muted">Chats on VibeMetrics are <b>request-only</b>. To talk to someone, open their profile and send a short intro. You can chat once they accept.</p>
      <ul className="tips">
        <li>🛡️ Keep phone numbers and addresses private until you trust someone.</li>
        <li>🚗 Meeting for a drive? Meet in a busy public place and tell a friend your plans.</li>
        <li>⚑ Something feels off? Block or report — we take it seriously.</li>
      </ul>
    </div>
  );
}

function Conversation({ id, onChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { refreshCounts } = useRealtime();
  const { data, error, loading, setData } = useApi(`/connections/${id}/messages`);
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const [confirmBlock, setConfirmBlock] = useState(false);
  const listRef = useRef(null);

  useEffect(() => { if (data) { refreshCounts(); onChange(); } }, [!!data]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [data?.messages.length]);

  useSocketEvent('dm', (m) => {
    if (m.connectionId !== id) return;
    setData((s) => (s && !s.messages.some((x) => x.id === m.id) ? { ...s, messages: [...s.messages, m] } : s));
    if (m.authorId !== user.id) api(`/connections/${id}/read`, { method: 'POST' }).then(refreshCounts).catch(() => {});
  });
  useSocketEvent('connections', () => {
    // if the other person blocked us, the chat disappears
    api(`/connections/${id}/messages`).catch(() => navigate('/messages', { replace: true }));
  });

  if (loading && !data) return <Loader />;
  if (error) return <div className="empty-pane"><p className="muted">{error}</p><Link to="/messages" className="btn ghost sm">Back</Link></div>;
  const other = data.chat.user;

  const send = async (e) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setSendError('');
    try {
      const d = await api(`/connections/${id}/messages`, { method: 'POST', body: { body } });
      setDraft('');
      setData((s) => (s.messages.some((x) => x.id === d.message.id) ? s : { ...s, messages: [...s.messages, d.message] }));
    } catch (err) { setSendError(err.message); }
  };

  const block = async () => {
    await api(`/users/${other.username}/block`, { method: 'POST' });
    onChange();
    navigate('/messages', { replace: true });
  };

  return (
    <div className="convo">
      <header className="convo-head">
        <Link to="/messages" className="back mobile-only" aria-label="Back to messages">←</Link>
        <Avatar user={other} size={38} />
        <div className="convo-who">
          <Link to={`/u/${other.username}`}><b>{other.displayName}</b></Link>
          <span className="muted small">{[other.car, other.city].filter(Boolean).join(' · ')}</span>
        </div>
        <div className="convo-tools">
          {!confirmBlock && <button className="action subtle" onClick={() => setConfirmBlock(true)}>Block</button>}
          {confirmBlock && (
            <span className="confirm">
              Block {other.displayName}?
              <button className="btn sm danger" onClick={block}>Block</button>
              <button className="btn ghost sm" onClick={() => setConfirmBlock(false)}>No</button>
            </span>
          )}
          <ReportButton type="user" id={other.id} />
        </div>
      </header>

      <div className="convo-messages" ref={listRef}>
        <p className="convo-note muted small">🤝 You and {other.displayName} are connected — be kind, and keep personal details private until you trust each other.</p>
        {data.messages.map((m, i) => {
          const mine = m.authorId === user.id;
          const prev = data.messages[i - 1];
          const grouped = prev && prev.authorId === m.authorId && Date.parse(m.createdAt) - Date.parse(prev.createdAt) < 5 * 60000;
          return (
            <div key={m.id} className={`bubble-row ${mine ? 'mine' : ''} ${grouped ? 'grouped' : ''}`}>
              <div className="bubble">
                <p>{m.body}</p>
                <span className="time">{formatTime(m.createdAt)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {sendError && <p className="field-error convo-error">{sendError}</p>}
      <form className="convo-input" onSubmit={send}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Message ${other.displayName}`} maxLength={1000} aria-label="Message" autoFocus />
        <button className="btn" disabled={!draft.trim()}>Send</button>
      </form>
    </div>
  );
}
