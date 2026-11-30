import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, useApi, useMeta } from '../api.js';
import { useAuth } from '../auth.jsx';
import PostCard from '../components/PostCard.jsx';
import { TAGLINE } from '../components/Layout.jsx';
import { Avatar, Empty, ErrorBox, Loader, Logo, SearchBox, Wordmark } from '../components/ui.jsx';

const SORTS = [['hot', '🔥 Hot'], ['new', '✨ New'], ['top', '▲ Top']];

const EMPTY_HINTS = {
  'media': 'Share a photo of your car, a scenic shot from your last drive, or a dashcam clip (paste a YouTube link).',
  'music': 'Paste a Spotify playlist link and it will play right inside the post.',
  'trips': 'Planning a drive? Post it here and find people to convoy with.',
};

export default function Home() {
  const { user } = useAuth();
  const meta = useMeta();
  const [params, setParams] = useSearchParams();
  const topic = params.get('topic') || '';
  const sort = params.get('sort') || 'hot';
  const q = params.get('q') || '';

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key === 'sort' && value === 'hot') next.delete('sort');
    setParams(next, { replace: true });
  };

  const query = new URLSearchParams({ topic, sort, q }).toString();
  const { data, error, loading, reload, setData } = useApi(`/posts?${query}`, user?.id);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  useEffect(() => setPage(1), [query]);

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const d = await api(`/posts?${query}&page=${page + 1}`);
      setData((s) => ({ posts: [...s.posts, ...d.posts.filter((p) => !s.posts.some((x) => x.id === p.id))], hasMore: d.hasMore }));
      setPage((p) => p + 1);
    } finally { setLoadingMore(false); }
  };

  const updatePost = (post) => setData((s) => ({ ...s, posts: s.posts.map((p) => (p.id === post.id ? post : p)) }));
  const currentTopic = meta?.topics.find((t) => t.id === topic);

  return (
    <div className="container feed-layout">
      <div className="feed-main">
        {!user && (
          <div className="welcome">
            <div>
              <h1>Welcome to VibeMetrics</h1>
              <p>{TAGLINE} Read what drivers across India are sharing — then join to post, comment and plan drives together.</p>
            </div>
            <Link to="/login?mode=join" className="btn">Join free</Link>
          </div>
        )}

        <div className="topic-bar" role="tablist" aria-label="Filter by topic">
          <button role="tab" aria-selected={!topic} className={`topic-pill ${!topic ? 'active' : ''}`} onClick={() => set('topic', '')}>All</button>
          {meta?.topics.map((t) => (
            <button key={t.id} role="tab" aria-selected={topic === t.id} className={`topic-pill topic-${t.id} ${topic === t.id ? 'active' : ''}`} onClick={() => set('topic', t.id)}>
              {t.name}
            </button>
          ))}
        </div>

        <div className="feed-toolbar">
          <div className="segmented">
            {SORTS.map(([id, label]) => (
              <button key={id} className={sort === id ? 'active' : ''} onClick={() => set('sort', id)}>{label}</button>
            ))}
          </div>
          <SearchBox value={q} onSubmit={(v) => set('q', v)} placeholder="Search posts…" />
        </div>

        {currentTopic && <p className="topic-desc muted">{currentTopic.desc}</p>}
        {q && <p className="muted">Results for “{q}” · <button className="linkish" onClick={() => set('q', '')}>clear search</button></p>}

        {user && (
          <Link to={`/submit${topic ? `?topic=${topic}` : ''}`} className="compose">
            <Avatar user={user} size={34} />
            <span>Share a drive, a question, a playlist…</span>
            <span className="btn sm">Post</span>
          </Link>
        )}

        {loading && !data && <Loader />}
        {error && <ErrorBox error={error} onRetry={reload} />}
        {data && data.posts.length === 0 && (
          <Empty title={q ? 'No posts match your search' : 'Nothing here yet'}>
            <p className="muted">{EMPTY_HINTS[topic] || 'Be the first to start the conversation.'}</p>
            <Link to={`/submit${topic ? `?topic=${topic}` : ''}`} className="btn sm">Create a post</Link>
          </Empty>
        )}
        {data && (
          <div className="feed">
            {data.posts.map((p) => <PostCard key={p.id} post={p} onChange={updatePost} />)}
          </div>
        )}
        {data?.hasMore && (
          <button className="btn ghost block load-more" onClick={loadMore} disabled={loadingMore}>
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        )}
      </div>

      <Sidebar topic={topic} onTopic={(t) => set('topic', t)} />
    </div>
  );
}

function Sidebar({ topic, onTopic }) {
  const { user } = useAuth();
  const meta = useMeta();
  const { data: stats } = useApi('/stats');
  return (
    <aside className="feed-side">
      <div className="card about-card">
        <div className="about-head"><Logo size={34} /><div><Wordmark className="sm" /><span>{TAGLINE}</span></div></div>
        <p className="muted">A community for people in India who love to drive — share roads, ask car questions, swap playlists and plan drives together.</p>
        {stats && (
          <div className="mini-stats">
            <div><b>{stats.members}</b><span>members</span></div>
            <div><b>{stats.posts}</b><span>posts</span></div>
            <div><b>{stats.postsThisWeek}</b><span>this week</span></div>
          </div>
        )}
        {user
          ? <Link to="/submit" className="btn block">+ Create post</Link>
          : <Link to="/login?mode=join" className="btn block">Join the community</Link>}
      </div>

      <div className="card">
        <h3 className="side-title">Topics</h3>
        <ul className="side-topics">
          {meta?.topics.map((t) => (
            <li key={t.id}>
              <button className={topic === t.id ? 'active' : ''} onClick={() => onTopic(topic === t.id ? '' : t.id)}>
                <i className={`dot topic-${t.id}`} />
                <span><b>{t.name}</b><small>{t.desc}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="card safety-card">
        <h3 className="side-title">🛡️ Safe by design</h3>
        <ul>
          <li>Nobody can message you unless <b>you accept</b> their chat request.</li>
          <li>Block or report anyone, anytime.</li>
          <li>Photo location data is removed on upload.</li>
        </ul>
        <Link to="/guidelines" className="link">Read the community guidelines →</Link>
      </div>
    </aside>
  );
}
