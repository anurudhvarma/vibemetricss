import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, useMeta } from '../api.js';
import { useAuth } from '../auth.jsx';
import Cover from './Cover.jsx';
import { Avatar, RoadScore } from './ui.jsx';
import { paragraphs, timeAgo } from '../utils.js';

export function TopicTag({ topic, link = true }) {
  const meta = useMeta();
  const t = meta?.topics.find((x) => x.id === topic);
  if (!t) return null;
  const cls = `topic-tag topic-${t.id}`;
  return link ? <Link to={`/?topic=${t.id}`} className={cls}>{t.name}</Link> : <span className={cls}>{t.name}</span>;
}

export function PostByline({ post }) {
  const a = post.author;
  return (
    <div className="byline">
      <TopicTag topic={post.topic} />
      <span className="byline-author">
        <Avatar user={a} size={20} />
        {a.username ? <Link to={`/u/${a.username}`}>{a.displayName}</Link> : a.displayName}
      </span>
      {a.car && <span className="car-chip">{a.car}</span>}
      <span className="muted">{timeAgo(post.createdAt)}</span>
      {post.sample && <span className="sample-tag" title="Example content for testing — removed before launch">Sample</span>}
    </div>
  );
}

export function DriveMeta({ drive }) {
  if (!drive) return null;
  return (
    <div className="drive-meta">
      {drive.from && drive.to && <span className="route">{drive.from} → {drive.to}</span>}
      {drive.distanceKm && <span>{drive.distanceKm} km</span>}
      {drive.region && <span>{drive.region}</span>}
      {drive.bestSeason && <span>Best: {drive.bestSeason}</span>}
      {drive.roadScore && <span className="score-wrap">Road <RoadScore value={drive.roadScore} label={false} /></span>}
    </div>
  );
}

/** Photo, YouTube, Spotify or a plain link — in that order of priority. */
export function Media({ post, full = false }) {
  const [playing, setPlaying] = useState(false);
  const { embed } = post;

  const pieces = [];
  if (post.image) {
    pieces.push(<img key="img" className="post-image" src={post.image} alt="" loading="lazy" />);
  } else if (post.topic === 'drives' && !embed) {
    pieces.push(<div key="cover" className="post-cover"><Cover post={post} /></div>);
  }

  if (embed?.provider === 'youtube') {
    pieces.push(
      <div key="yt" className="video">
        {playing || full ? (
          <iframe
            src={`${embed.url}${playing ? '?autoplay=1' : ''}`}
            title={post.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" className="video-thumb" onClick={() => setPlaying(true)} aria-label="Play video">
            <img src={embed.thumb} alt="" loading="lazy" />
            <span className="play" aria-hidden="true">▶</span>
          </button>
        )}
      </div>,
    );
  } else if (embed?.provider === 'spotify') {
    const tall = full && ['playlist', 'album', 'artist', 'show'].includes(embed.kind);
    pieces.push(
      <iframe
        key="sp"
        className="spotify"
        src={`${embed.url}?utm_source=generator&theme=0`}
        height={tall ? 352 : 152}
        loading="lazy"
        title={post.title}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      />,
    );
  } else if (post.link) {
    pieces.push(
      <a key="link" className="link-card" href={post.link} target="_blank" rel="noopener noreferrer nofollow">
        <span>🔗 {post.linkDomain}</span><span aria-hidden="true">↗</span>
      </a>,
    );
  }
  return pieces.length ? <div className="media">{pieces}</div> : null;
}

export function VoteButton({ post, onChange }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const vote = async () => {
    if (!user) return navigate('/login', { state: { from: location.pathname + location.search } });
    setBusy(true);
    try { onChange(await api(`/posts/${post.id}/vote`, { method: 'POST' })); } finally { setBusy(false); }
  };
  return (
    <button type="button" className={`action vote ${post.voted ? 'on' : ''}`} onClick={vote} disabled={busy} aria-pressed={post.voted} title="Upvote">
      <span aria-hidden="true">▲</span> {post.voteCount}
    </button>
  );
}

export function ShareButton({ post }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/p/${post.id}`;
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) await navigator.share({ title: post.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { /* cancelled */ }
  };
  return <button type="button" className="action" onClick={share}>{copied ? '✓ Link copied' : '↗ Share'}</button>;
}

export default function PostCard({ post, onChange }) {
  const update = (patch) => onChange?.({ ...post, ...patch });
  return (
    <article className="post-card">
      <PostByline post={post} />
      <Link to={`/p/${post.id}`} className="post-card-link">
        <h2>{post.title}</h2>
        <DriveMeta drive={post.drive} />
        {post.body && (
          <div className="post-excerpt">
            {paragraphs(post.body).slice(0, 2).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        )}
        {post.truncated && <span className="read-more">Read more</span>}
      </Link>
      <Media post={post} />
      <div className="actions">
        <VoteButton post={post} onChange={update} />
        <Link to={`/p/${post.id}#comments`} className="action">💬 {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}</Link>
        <ShareButton post={post} />
      </div>
    </article>
  );
}
