import { Link } from 'react-router-dom';
import { SITE } from './content.js';
import { JoinButtons, SocialList } from './components.jsx';

const PILLARS = [
  {
    icon: '🛣️',
    title: 'Share your journey',
    text: 'The weekend drive that cleared your head, the holiday road trip, the hidden road you found by accident. Tell the whole story — the route, the stops, the moments.',
  },
  {
    icon: '🤝',
    title: 'Find your people',
    text: 'Connect with like-minded drivers near you, and plan drives and trips together. Some of the best roads are better with company.',
  },
  {
    icon: '🚗',
    title: 'Talk cars',
    text: 'Thinking of a new car, or a used one? Ask, compare, and share what you actually think of yours. Honest opinions from real owners, not brochures.',
  },
  {
    icon: '🎧',
    title: 'Share the soundtrack',
    text: 'Every drive has a playlist. Share yours from Spotify or Apple Music, and find something new for the next one.',
  },
  {
    icon: '📍',
    title: 'Discover new places',
    text: 'Lakes, ghats, viewpoints, chai stops — places you only find by driving there. Share what you found, so others can go too.',
  },
  {
    icon: '⛰️',
    title: 'Any car, any terrain',
    text: 'Hatchback or 4x4, highway or hairpin, tarmac or trail. If you love driving it, it belongs here.',
  },
];

const COMING = [
  'Your own profile — show off your car and your drives',
  'Post your own stories, and comment on others',
  'Safe, request-only chat to connect with other drivers',
  'Drive groups to plan trips and convoys together',
];

export default function About() {
  return (
    <section className="container page narrow about-page">
      <p className="eyebrow">About VibeMetricss</p>
      <h1>{SITE.tagline}</h1>
      <p className="lead">
        VibeMetricss started with something simple: weekend drives out of Bangalore to unwind — away from the traffic,
        the noise and the headaches of the city. Every drive came back with a story, a new place or a great song. And
        the best part was always sharing it with people who get it.
      </p>
      <p className="lead">
        That’s what this place is for. A community for people who love to drive, where you can share your journeys,
        talk cars, and find like-minded people to plan the next drive with.
      </p>

      <h2>What you can do here</h2>
      <div className="about-grid">
        {PILLARS.map((p) => (
          <div key={p.title} className="card about-pillar">
            <span className="about-icon" aria-hidden="true">{p.icon}</span>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </div>
        ))}
      </div>

      <h2>Where we are right now</h2>
      <p>
        It’s early days, and we’re building this slowly and properly. For now, every post on the site is a real drive or
        story, picked by hand. Got one of your own? <Link className="link" to="/submit">Send it in</Link> and we’ll
        feature it with credit to you.
      </p>
      <div className="card coming-card">
        <span className="eyebrow">Coming next</span>
        <ul>{COMING.map((c) => <li key={c}>{c}</li>)}</ul>
      </div>

      <h2>Find us</h2>
      <p>Watch the drives, comment, and say hi — this is where you can find and talk to us.</p>
      <div className="card"><SocialList /></div>

      <h2>Our promise</h2>
      <p>
        Good vibes and safe roads. We’ll never celebrate dangerous driving, we’ll always credit the people behind the
        stories, and when chat arrives, nobody will be able to message you unless you accept.
      </p>

      <div className="about-cta card">
        <div>
          <b>Come along for the drive.</b>
          <p className="muted small">Follow along on Instagram and YouTube, or share your own journey with us.</p>
        </div>
        <JoinButtons compact />
      </div>
    </section>
  );
}
