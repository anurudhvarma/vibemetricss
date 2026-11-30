import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Cover from '../../client/src/components/Cover.jsx';
import { Logo, RoadScore } from '../../client/src/components/ui.jsx';
import { formatDate, paragraphs } from '../../client/src/utils.js';
import { SITE, TOPICS } from './content.js';
import { instagramPermalink, parseLink } from './embeds.js';
import { InstagramIcon, SpotifyIcon, YouTubeIcon } from './icons.jsx';

export const instagramUrl = SITE.instagramHandle ? `https://www.instagram.com/${SITE.instagramHandle}/` : '';
export const youtubeUrl = SITE.youtubeHandle ? `https://www.youtube.com/@${SITE.youtubeHandle}` : '';
export const postUrl = (id) => `${window.location.origin}${window.location.pathname}#/p/${id}`;

/** Every place people can find and interact with VibeMetricss. Add new networks here. */
export const SOCIALS = [
  instagramUrl && { id: 'instagram', name: 'Instagram', handle: `@${SITE.instagramHandle}`, url: instagramUrl, action: 'Follow', Icon: InstagramIcon },
  youtubeUrl && { id: 'youtube', name: 'YouTube', handle: `@${SITE.youtubeHandle}`, url: youtubeUrl, action: 'Subscribe', Icon: YouTubeIcon },
].filter(Boolean);

export function TopicTag({ topic }) {
  const t = TOPICS.find((x) => x.id === topic);
  if (!t) return null;
  return <Link to={`/?topic=${t.id}`} className={`topic-tag topic-${t.id}`}>{t.name}</Link>;
}

export function Byline({ post }) {
  return (
    <div className="byline">
      <TopicTag topic={post.topic} />
      {post.submittedBy ? (
        <span className="byline-author">
          <span className="community-tag">Community</span>
          {post.submittedBy.instagram
            ? <a href={`https://www.instagram.com/${post.submittedBy.instagram}/`} target="_blank" rel="noopener noreferrer">@{post.submittedBy.instagram}</a>
            : post.submittedBy.name}
        </span>
      ) : (
        <span className="byline-author"><span className="brand-dot"><Logo size={20} mini /></span>VibeMetricss</span>
      )}
      <span className="muted">{formatDate(post.date)}</span>
      {post.featured && <span className="featured-tag">★ Featured</span>}
    </div>
  );
}

export function DriveMeta({ drive }) {
  if (!drive) return null;
  return (
    <div className="drive-meta">
      {drive.from && drive.to && <span className="route">{drive.from} → {drive.to}</span>}
      {!drive.from && drive.to && <span className="route">📍 {drive.to}</span>}
      {drive.distanceKm ? <span>{drive.distanceKm} km</span> : null}
      {drive.region && <span>{drive.region}</span>}
      {drive.bestSeason && <span>Best: {drive.bestSeason}</span>}
      {drive.roadScore > 0 && <span className="score-wrap">Road <RoadScore value={drive.roadScore} label={false} /></span>}
    </div>
  );
}

/** Embeds an Instagram post or reel using Instagram's official embed script. */
export function InstagramEmbed({ url }) {
  const permalink = instagramPermalink(url);
  const ref = useRef(null);
  useEffect(() => {
    if (!permalink) return;
    const process = () => window.instgrm?.Embeds.process();
    const existing = document.getElementById('ig-embed-js');
    if (window.instgrm) process();
    else if (existing) existing.addEventListener('load', process, { once: true });
    else {
      const s = document.createElement('script');
      s.id = 'ig-embed-js';
      s.async = true;
      s.src = 'https://www.instagram.com/embed.js';
      s.onload = process;
      document.body.appendChild(s);
    }
  }, [permalink]);
  if (!permalink) return null;
  // Instagram replaces this markup with its own iframe, so React must not manage the children.
  const html = `<blockquote class="instagram-media" data-instgrm-permalink="${permalink}?utm_source=ig_embed" data-instgrm-version="14" style="background:#fff;border:0;border-radius:10px;margin:0 auto;max-width:100%;min-width:0;width:100%;"><a href="${permalink}" target="_blank" rel="noopener noreferrer">View this post on Instagram</a></blockquote>`;
  return <div className="ig-wrap" ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** A slim wine-tinted frame around an embed, with a small caption naming the source. */
function EmbedFrame({ kind, Icon, label, href, children }) {
  return (
    <figure className={`embed-frame embed-${kind}`}>
      <figcaption>
        <span className="embed-label"><Icon size={14} /> {label}</span>
        {href && <a href={href} target="_blank" rel="noopener noreferrer">Open ↗</a>}
      </figcaption>
      {children}
    </figure>
  );
}

export function Media({ post, full = false }) {
  const [playing, setPlaying] = useState(false);
  const embed = parseLink(post.link);
  const pieces = [];

  if (post.instagram) {
    pieces.push(
      <EmbedFrame key="ig" kind="instagram" Icon={InstagramIcon} label="Instagram" href={instagramPermalink(post.instagram)}>
        <InstagramEmbed url={post.instagram} />
      </EmbedFrame>,
    );
  } else if (post.image) {
    pieces.push(<img key="img" className="post-image" src={post.image} alt="" loading="lazy" />);
  } else if (post.topic === 'drives' && embed?.provider !== 'youtube') {
    pieces.push(<div key="cover" className="post-cover"><Cover post={{ ...post, hue: post.hue ?? undefined }} /></div>);
  }

  if (embed?.provider === 'youtube') {
    pieces.push(
      <EmbedFrame key="yt" kind="youtube" Icon={YouTubeIcon} label="YouTube" href={post.link}>
        <div className="video">
          {playing || full ? (
            <iframe src={`${embed.url}${playing ? '?autoplay=1' : ''}`} title={post.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          ) : (
            <button type="button" className="video-thumb" onClick={() => setPlaying(true)} aria-label="Play video">
              <img src={embed.thumb} alt="" loading="lazy" />
              <span className="play" aria-hidden="true">▶</span>
            </button>
          )}
        </div>
      </EmbedFrame>,
    );
  } else if (embed?.provider === 'spotify') {
    const tall = full && ['playlist', 'album', 'artist', 'show'].includes(embed.kind);
    pieces.push(
      <EmbedFrame key="sp" kind="spotify" Icon={SpotifyIcon} label="Spotify" href={post.link}>
        <iframe className="spotify" src={`${embed.url}?utm_source=generator&theme=0`} height={tall ? 352 : 152}
          loading="lazy" title={post.title} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
      </EmbedFrame>,
    );
  } else if (embed?.provider === 'link') {
    pieces.push(
      <a key="link" className="link-card" href={post.link} target="_blank" rel="noopener noreferrer">
        <span>🔗 {embed.domain}</span><span aria-hidden="true">↗</span>
      </a>,
    );
  }
  return pieces.length ? <div className="media">{pieces}</div> : null;
}

export function ShareActions({ post }) {
  const [copied, setCopied] = useState(false);
  const url = postUrl(post.id);
  const ig = instagramPermalink(post.instagram);
  const yt = parseLink(post.link)?.provider === 'youtube' ? post.link : '';
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
  };
  return (
    <div className="actions">
      {ig && <a className="action social" href={ig} target="_blank" rel="noopener noreferrer"><InstagramIcon /> Comment on Instagram</a>}
      {yt && <a className="action social" href={yt} target="_blank" rel="noopener noreferrer"><YouTubeIcon /> Comment on YouTube</a>}
      <a className="action wa" href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${url}`)}`} target="_blank" rel="noopener noreferrer">
        Share on WhatsApp
      </a>
      <button type="button" className="action" onClick={copy}>{copied ? '✓ Link copied' : '🔗 Copy link'}</button>
    </div>
  );
}

/** First ~260 characters, cut at a word boundary. */
function preview(body, max = 260) {
  const text = paragraphs(body)
    .map((p) => (p.startsWith('## ') ? p.split('\n').slice(1).join('\n') : p))
    .filter(Boolean)
    .join('\n');
  if (text.length <= max) return { text, cut: false };
  const cut = text.slice(0, max);
  return { text: `${cut.slice(0, cut.lastIndexOf(' '))}…`, cut: true };
}

export function PostCard({ post }) {
  const { text, cut } = preview(post.body);
  return (
    <article className={`post-card ${post.featured ? 'is-featured' : ''}`}>
      <Byline post={post} />
      <Link to={`/p/${post.id}`} className="post-card-link">
        <h2>{post.title}</h2>
        <DriveMeta drive={post.drive} />
        {post.body && <p className="post-excerpt">{text}</p>}
        {cut && <span className="read-more">Read more</span>}
      </Link>
      <Media post={post} />
      <ShareActions post={post} />
    </article>
  );
}

/** "Follow on Instagram" / "Subscribe on YouTube" buttons. */
export function SocialButtons({ size = '' }) {
  return SOCIALS.map((s, i) => (
    <a key={s.id} className={`btn ${size} ${i > 0 ? 'ghost' : ''} social-btn`} href={s.url} target="_blank" rel="noopener noreferrer">
      <s.Icon size={size === 'sm' ? 15 : 18} /> {s.action} on {s.name}
    </a>
  ));
}

/** The ways visitors can take part while member accounts are not live yet. */
export function JoinButtons({ compact = false }) {
  const buttons = [...SocialButtons({})];
  buttons.push(<Link key="submit" className="btn ghost" to="/submit">Share your drive</Link>);
  if (SITE.whatsappCommunityUrl) buttons.push(<a key="wa" className="btn ghost" href={SITE.whatsappCommunityUrl} target="_blank" rel="noopener noreferrer">Join on WhatsApp</a>);
  if (!compact) buttons.push(<Link key="about" className="btn ghost" to="/about">About us</Link>);
  return buttons.length ? <div className="join-buttons">{buttons}</div> : null;
}

/** A list of every social account with its handle — used in the sidebar and About page. */
export function SocialList() {
  if (!SOCIALS.length) return null;
  return (
    <ul className="social-list">
      {SOCIALS.map((s) => (
        <li key={s.id}>
          <a href={s.url} target="_blank" rel="noopener noreferrer">
            <span className={`social-badge social-${s.id}`}><s.Icon size={18} /></span>
            <span><b>{s.name}</b><small>{s.handle}</small></span>
            <span className="social-cta">{s.action} ↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
