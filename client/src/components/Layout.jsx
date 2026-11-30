import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useRealtime } from '../realtime.jsx';
import { Avatar, Logo, Wordmark } from './ui.jsx';

export const TAGLINE = 'Where drivers connect, plan drives and share the journey.';

export function Brand({ withTagline = false }) {
  return (
    <Link to="/" className="brand" aria-label="VibeMetrics home">
      <Logo />
      <span className="brand-text">
        <span className="brand-name"><Wordmark /></span>
        {withTagline && <span className="brand-tagline">{TAGLINE}</span>}
      </span>
    </Link>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const { counts } = useRealtime();
  const [open, setOpen] = useState(false);
  const { pathname, search } = useLocation();
  useEffect(() => setOpen(false), [pathname, search]);
  const badge = counts.requests + counts.unread;

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Brand withTagline />
        {user && (
          <NavLink to="/messages" className="nav-icon mobile-only" aria-label={`Messages${badge ? `, ${badge} new` : ''}`}>
            💬{badge > 0 && <span className="badge-count">{badge}</span>}
          </NavLink>
        )}
        <button className="nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
          <span /><span /><span />
        </button>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end>Feed</NavLink>
          {user && (
            <NavLink to="/messages" className="with-badge">
              Messages {badge > 0 && <span className="badge-count">{badge}</span>}
            </NavLink>
          )}
          <NavLink to="/guidelines">Guidelines</NavLink>
          <div className="nav-auth">
            {user ? (
              <>
                <Link to="/submit" className="btn sm">+ Create post</Link>
                <Link to={`/u/${user.username}`} className="nav-user" title="Your profile">
                  <Avatar user={user} size={30} /> <span>{user.displayName}</span>
                </Link>
                <button className="btn ghost sm" onClick={logout}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" state={{ from: pathname + search }} className="btn ghost sm">Log in</Link>
                <Link to="/login?mode=join" state={{ from: pathname + search }} className="btn sm">Join free</Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Brand withTagline />
        <div className="footer-links">
          <Link to="/">Feed</Link>
          <Link to="/guidelines">Community guidelines</Link>
          <Link to="/login?mode=join">Join</Link>
        </div>
      </div>
      <div className="container footer-base muted">
        <span>© {new Date().getFullYear()} VibeMetrics · Made in India</span>
        <span>Drive safe. Wear your seatbelt. Never drink and drive.</span>
      </div>
    </footer>
  );
}

export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo(0, 0); }, [pathname, hash]);
  return null;
}
