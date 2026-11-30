import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { paragraphs } from '../../client/src/utils.js';
import { POSTS, SITE } from './content.js';
import { Byline, DriveMeta, JoinButtons, Media, PostCard, ShareActions } from './components.jsx';

export default function PostView() {
  const { id } = useParams();
  const post = POSTS.find((p) => p.id === id);

  useEffect(() => {
    document.title = post ? `${post.title} — VibeMetricss` : 'VibeMetricss';
    return () => { document.title = `VibeMetricss — ${SITE.tagline}`; };
  }, [post]);

  if (!post) {
    return (
      <section className="container page narrow center">
        <h1>Post not found</h1>
        <Link to="/" className="btn">Back to the feed</Link>
      </section>
    );
  }

  const more = POSTS.filter((p) => p.id !== post.id && p.topic === post.topic)
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 2);

  return (
    <section className="container page narrow">
      <Link to="/" className="back-link">← Back to feed</Link>
      <article className="post-full card">
        <Byline post={post} />
        <h1>{post.title}</h1>
        <DriveMeta drive={post.drive} />
        {post.body && (
          <div className="post-body">
            {paragraphs(post.body).flatMap((p, i) => {
              if (!p.startsWith('## ')) return [<p key={i}>{p}</p>];
              const [heading, ...rest] = p.split('\n');
              return [<h3 key={`${i}h`}>{heading.slice(3)}</h3>, rest.length > 0 && <p key={i}>{rest.join('\n')}</p>];
            })}
          </div>
        )}
        <Media post={post} full />
        {post.sources?.length > 0 && (
          <div className="sources">
            <b>Sources</b>
            <ul>
              {post.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></li>)}
            </ul>
          </div>
        )}
        <ShareActions post={post} />
      </article>

      <div className="card cta-inline">
        <div>
          <b>Have something to add?</b>
          <p className="muted small">Comments and member accounts are coming soon. For now, talk to us on Instagram.</p>
        </div>
        <JoinButtons compact />
      </div>

      {more.length > 0 && (
        <>
          <h2 className="section-title">More like this</h2>
          <div className="feed">{more.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </>
      )}
    </section>
  );
}
