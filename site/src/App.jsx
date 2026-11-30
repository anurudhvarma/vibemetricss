import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Logo, Wordmark } from '../../client/src/components/ui.jsx';
import { SITE } from './content.js';
import { SOCIALS } from './components.jsx';
import Feed from './Feed.jsx';
import PostView from './PostView.jsx';
import About from './About.jsx';
import Submit from './Submit.jsx';
import Compare from './Compare.jsx';

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="app">
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<Feed />} />
          <Route path="/p/:id" element={<PostView />} />
          <Route path="/about" element={<About />} />
          <Route path="/submit" element={<Submit />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="VibeMetricss home">
      <Logo />
      <span className="brand-text">
        <span className="brand-name"><Wordmark /></span>
        <span className="brand-tagline">{SITE.tagline}</span>
      </span>
    </Link>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Brand />
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
          <span /><span /><span />
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end>Feed</NavLink>
          <NavLink to="/compare">Compare cars</NavLink>
          <NavLink to="/submit">Share your drive</NavLink>
          <NavLink to="/about">About</NavLink>
          <div className="nav-auth nav-socials">
            {SOCIALS.map((s) => (
              <a key={s.id} className="btn ghost sm social-btn" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.action} VibeMetricss on ${s.name}`}>
                <s.Icon size={16} /> <span>{s.name}</span>
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Brand />
        <div className="footer-links">
          <Link to="/">Feed</Link>
          <Link to="/compare">Compare cars</Link>
          <Link to="/submit">Share your drive</Link>
          <Link to="/about">About</Link>
          {SOCIALS.map((s) => (
            <a key={s.id} className="footer-social" href={s.url} target="_blank" rel="noopener noreferrer"><s.Icon size={16} /> {s.name}</a>
          ))}
          {SITE.contactEmail && <span>{SITE.contactEmail}</span>}
        </div>
      </div>
      <div className="container footer-base muted">
        <span>© {new Date().getFullYear()} VibeMetricss · Made in India</span>
        <span>Drive safe. Wear your seatbelt. Never drink and drive.</span>
      </div>
    </footer>
  );
}

function NotFound() {
  return (
    <section className="container page narrow center">
      <p className="eyebrow">Wrong turn</p>
      <h1>This road doesn’t exist.</h1>
      <Link to="/" className="btn">Back to the feed</Link>
    </section>
  );
}
