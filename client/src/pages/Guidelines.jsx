import { Link } from 'react-router-dom';
import { TAGLINE } from '../components/Layout.jsx';

const RULES = [
  ['Be kind', 'Disagree about cars all you like — but respect the person. No insults, hate or harassment.'],
  ['Keep it about the drive', 'Roads, cars, trips, safety and music. No selling, spam or self-promotion.'],
  ['Never glorify dangerous driving', 'No street racing, stunts on public roads or drunk driving content. Dashcam clips that teach a lesson are welcome.'],
  ['Protect your privacy', 'Don’t post phone numbers, home addresses or number plates of other people.'],
  ['Chat with consent', 'Chat requests should have a real reason. If someone declines, let it go.'],
];

const SAFETY = [
  'Nobody can message you unless you accept their chat request.',
  'You can block anyone. Blocked members can’t see your posts, comment on them or contact you.',
  'Report posts, comments or members that break the rules — reports are reviewed by the VibeMetrics team.',
  'Location data is removed from photos when you upload them.',
  'Meeting someone for a drive? Meet in a busy public place, go in your own car, and tell a friend where you’re going.',
];

export default function Guidelines() {
  return (
    <section className="container page narrow guidelines">
      <p className="eyebrow">Community guidelines</p>
      <h1>{TAGLINE}</h1>
      <p className="lead">VibeMetrics is a place for people who love to drive. These few rules keep it friendly, useful and safe for everyone.</p>

      <h2>The rules</h2>
      <ol className="rules">
        {RULES.map(([title, desc]) => <li key={title}><b>{title}</b><span>{desc}</span></li>)}
      </ol>

      <h2>How we keep you safe</h2>
      <ul className="safety-list">
        {SAFETY.map((s) => <li key={s}>{s}</li>)}
      </ul>

      <p className="muted">Breaking these rules can get posts removed or accounts suspended.</p>
      <Link to="/" className="btn">Back to the feed</Link>
    </section>
  );
}
