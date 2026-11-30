import { Link } from 'react-router-dom';
import { SITE } from './content.js';
import { instagramUrl } from './components.jsx';
import { InstagramIcon } from './icons.jsx';

const dmUrl = SITE.instagramHandle ? `https://ig.me/m/${SITE.instagramHandle}` : '';

export default function Submit() {
  return (
    <section className="container page narrow guidelines submit-page">
      <p className="eyebrow">Share your drive</p>
      <h1>Got a road, a clip or a story? Get featured on VibeMetricss.</h1>
      <p className="lead">VibeMetricss is built on real drives from real people. Send us yours — if it fits, we’ll write it up and feature it on the site with credit to you.</p>

      <div className="card submit-ways">
        <h2>How to send it</h2>
        <div className="join-buttons">
          {dmUrl && <a className="btn social-btn" href={dmUrl} target="_blank" rel="noopener noreferrer"><InstagramIcon size={18} /> Send us a DM on Instagram</a>}
          {SITE.submitFormUrl && <a className="btn ghost" href={SITE.submitFormUrl} target="_blank" rel="noopener noreferrer">📝 Fill in the form</a>}
        </div>
        {SITE.contactEmail && <p className="muted small">Or email us at <b>{SITE.contactEmail}</b></p>}
        {!dmUrl && !SITE.submitFormUrl && !SITE.contactEmail && <p className="muted">Submissions are opening soon.</p>}
      </div>

      <h2>What to include</h2>
      <ol className="rules">
        <li><b>The link</b><span>Your Instagram post or reel, or YouTube video. Or tag us on either and we’ll find it.</span></li>
        <li><b>What it’s about</b><span>A few lines in your own words — we’ll polish the write-up for you.</span></li>
        <li><b>For drives</b><span>Where from and to, roughly how many km, the best time to go, and how good the road is out of 5.</span></li>
        <li><b>Your car</b><span>And anything else worth mentioning — the camera, the playlist, the chai stop.</span></li>
        <li><b>How to credit you</b><span>Your Instagram handle or first name.</span></li>
      </ol>

      <h2>A few ground rules</h2>
      <ul className="safety-list">
        <li>Only send content you shot yourself, or have permission to share.</li>
        <li>No racing, stunts or dangerous driving on public roads — we won’t feature it.</li>
        <li>Respect privacy: avoid clear shots of other people’s faces or number plates where you can.</li>
        <li>We may edit the write-up for length and clarity, and we’ll always credit you.</li>
      </ul>

      <p className="muted small">Want a post taken down later? Just message us{instagramUrl ? <> on <a className="link" href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a></> : ''} and we’ll remove it.</p>
      <p><Link to="/" className="link">← Back to the feed</Link></p>
    </section>
  );
}
