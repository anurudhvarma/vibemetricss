import { Link, useSearchParams } from 'react-router-dom';
import { Empty, Logo, SearchBox, Wordmark } from '../../client/src/components/ui.jsx';
import { POSTS, SITE, TOPICS } from './content.js';
import { JoinButtons, PostCard, SocialList } from './components.jsx';

// Featured first, then real posts (newest first), then starter samples at the bottom.
const sorted = [...POSTS].sort((a, b) =>
  (b.featured === true) - (a.featured === true) ||
  (a.sample === true) - (b.sample === true) ||
  b.date.localeCompare(a.date));

export default function Feed() {
  const [params, setParams] = useSearchParams();
  const topic = params.get('topic') || '';
  const q = (params.get('q') || '').trim();

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const needle = q.toLowerCase();
  const posts = sorted.filter((p) =>
    (!topic || p.topic === topic) &&
    (!needle || `${p.title} ${p.body} ${p.drive?.from || ''} ${p.drive?.to || ''}`.toLowerCase().includes(needle)));
  const current = TOPICS.find((t) => t.id === topic);
  const counts = Object.fromEntries(TOPICS.map((t) => [t.id, POSTS.filter((p) => p.topic === t.id).length]));

  return (
    <div className="container feed-layout">
      <div className="feed-main">
        <section className="welcome site-hero">
          <div>
            <h1>{SITE.tagline}</h1>
            <p>{SITE.intro}</p>
            <JoinButtons compact />
          </div>
        </section>

        <div className="topic-bar" role="tablist" aria-label="Filter by topic">
          <button role="tab" aria-selected={!topic} className={`topic-pill ${!topic ? 'active' : ''}`} onClick={() => set('topic', '')}>All</button>
          {TOPICS.map((t) => (
            <button key={t.id} role="tab" aria-selected={topic === t.id} className={`topic-pill topic-${t.id} ${topic === t.id ? 'active' : ''}`} onClick={() => set('topic', t.id)}>
              {t.name}
            </button>
          ))}
        </div>

        <div className="feed-toolbar">
          <SearchBox value={q} onSubmit={(v) => set('q', v)} placeholder="Search drives, tips, songs…" />
        </div>
        {current && <p className="topic-desc muted">{current.desc}</p>}
        {q && <p className="muted">Results for “{q}” · <button className="linkish" onClick={() => set('q', '')}>clear search</button></p>}

        {posts.length === 0 ? (
          <Empty title={q ? 'Nothing matches your search' : 'No posts here yet'}>
            <p className="muted">{q ? 'Try a different word.' : 'Got something for this topic? Send it in and get featured.'}</p>
            {!q && <Link to="/submit" className="btn sm">Share yours</Link>}
          </Empty>
        ) : (
          <div className="feed">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
        )}
      </div>

      <aside className="feed-side">
        <div className="card about-card">
          <div className="about-head"><Logo size={34} /><div><Wordmark className="sm" /><span>{SITE.tagline}</span></div></div>
          <p className="muted">Weekend drives, road trips, car talk, playlists and new places — shared by people who drive to unwind. <Link className="link" to="/about">Read our story →</Link></p>
        </div>

        <div className="card">
          <h3 className="side-title">Topics</h3>
          <ul className="side-topics">
            {TOPICS.map((t) => (
              <li key={t.id}>
                <button className={topic === t.id ? 'active' : ''} onClick={() => set('topic', topic === t.id ? '' : t.id)}>
                  <i className={`dot topic-${t.id}`} />
                  <span><b>{t.name} <em className="count">{counts[t.id]}</em></b><small>{t.desc}</small></span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="card join-card">
          <h3 className="side-title">💬 Find us & join the conversation</h3>
          <SocialList />
          <ul>
            <li>Comment on our posts on Instagram and YouTube.</li>
            <li>Share any post with your friends on WhatsApp.</li>
            <li>Got a great road or clip? <Link className="link" to="/submit">Send it in</Link> and get featured.</li>
          </ul>
        </div>

        <div className="card coming-card">
          <span className="eyebrow">Coming soon</span>
          <ul>
            <li>Member profiles — show off your car</li>
            <li>Post your own drives and comment</li>
            <li>Safe, request-only chat</li>
            <li>Trip groups & convoys</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
