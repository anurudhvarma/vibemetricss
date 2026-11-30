import { useId } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { hueFrom, timeAgo } from '../utils.js';

// 270° speedometer arc around the badge centre (40×40 box). Length ≈ 70.69.
const GAUGE = 'M9.39 30.61 A15 15 0 1 1 30.61 30.61';

/**
 * VibeMetricss logo: a "VM" monogram inside a speedometer. The gauge revs up on load and
 * blips every few seconds, and the dashed road under the letters keeps moving (see .vm-logo in
 * styles.css). `mini` is a static version with bolder letters for very small sizes.
 */
export function Logo({ size = 36, mini = false }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`vm-logo ${mini ? 'is-mini' : ''}`} viewBox="0 0 40 40" width={size} height={size} role="img" aria-label="VibeMetricss">
      <defs>
        <linearGradient id={`vmg${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#6b1229" />
          <stop offset="0.55" stopColor="#b0284e" />
          <stop offset="1" stopColor="#f39ab0" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="19.2" fill="#140b0e" stroke="rgba(176, 40, 78, 0.55)" strokeWidth="0.8" />
      <path d={GAUGE} fill="none" stroke="#3a2128" strokeWidth="3" strokeLinecap="round" />
      <path className="vm-gauge" d={GAUGE} fill="none" stroke={`url(#vmg${id})`} strokeWidth="3" strokeLinecap="round" />
      <path d="M11.6 14.6 L15.3 24.6 L19 14.6" fill="none" stroke="#fff" strokeWidth={mini ? 2.8 : 2.3} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21 24.6 V14.6 L24.75 20.4 L28.5 14.6 V24.6" fill="none" stroke="#fff" strokeWidth={mini ? 2.8 : 2.3} strokeLinecap="round" strokeLinejoin="round" />
      {!mini && <path className="vm-road" d="M14 31.2 H26" fill="none" stroke="#f6f2f3" strokeOpacity="0.75" strokeWidth="1.3" strokeLinecap="round" />}
    </svg>
  );
}

/**
 * "VibeMetricss" wordmark: bold white V and M (the VM monogram) with "ibe" and "etricss"
 * in a lighter weight and a soft wine-rose gradient. Styles: .wordmark in styles.css.
 */
export function Wordmark({ className = '' }) {
  return (
    <span className={`wordmark ${className}`} aria-label="VibeMetricss">
      <span className="wm-cap" aria-hidden="true">V</span>
      <span className="wm-low" aria-hidden="true">ibe</span>
      <span className="wm-cap" aria-hidden="true">M</span>
      <span className="wm-low" aria-hidden="true">etricss</span>
    </span>
  );
}

export function Avatar({ user, size = 36 }) {
  const name = user?.displayName || user?.username || '?';
  const initials = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const h = hueFrom(user?.username || name);
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg, hsl(${h} 70% 45%), hsl(${(h + 40) % 360} 80% 35%))` }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function AuthorLine({ user, time, size = 32, showCar = true }) {
  return (
    <div className="author-line">
      <Avatar user={user} size={size} />
      <div>
        <div className="author-name">
          {user?.username && user.username !== 'deleted'
            ? <Link to={`/u/${user.username}`}>{user.displayName}</Link>
            : user?.displayName}
          {user?.role === 'team' && <span className="badge team">Team</span>}
        </div>
        <div className="author-meta">
          {showCar && user?.car && <span className="car-chip">{user.car}</span>}
          {time && <span>{timeAgo(time)}</span>}
        </div>
      </div>
    </div>
  );
}

export function RoadScore({ value, label = true }) {
  return (
    <span className="road-score" title={`Road score ${value}/5`}>
      {[1, 2, 3, 4, 5].map((i) => <i key={i} className={i <= value ? 'on' : ''} />)}
      {label && <b>{value}/5</b>}
    </span>
  );
}

export function Loader({ label = 'Loading' }) {
  return <div className="state"><span className="spinner" /> {label}…</div>;
}

export function ErrorBox({ error, onRetry }) {
  return (
    <div className="state error">
      <p>{error}</p>
      {onRetry && <button className="btn ghost sm" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Empty({ title, children }) {
  return (
    <div className="state empty">
      <h3>{title}</h3>
      {children}
    </div>
  );
}

export function LoginPrompt({ action = 'join the conversation' }) {
  const location = useLocation();
  return (
    <div className="login-prompt">
      <span>Log in to {action}.</span>
      <Link className="btn sm" to="/login" state={{ from: location.pathname }}>Log in</Link>
      <Link className="btn ghost sm" to="/login?mode=join" state={{ from: location.pathname }}>Create account</Link>
    </div>
  );
}

export function Field({ label, hint, children, error }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function Chips({ options, value, onChange, allLabel = 'All' }) {
  return (
    <div className="chips" role="tablist">
      <button type="button" className={`chip ${!value ? 'active' : ''}`} onClick={() => onChange('')}>{allLabel}</button>
      {options.map((o) => {
        const id = typeof o === 'string' ? o : o.id;
        const name = typeof o === 'string' ? o : o.name;
        return (
          <button type="button" key={id} className={`chip ${value === id ? 'active' : ''}`} onClick={() => onChange(id)}>
            {name}
          </button>
        );
      })}
    </div>
  );
}

export function HeartIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"
        fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function SearchBox({ value, onSubmit, placeholder }) {
  return (
    <form
      className="search"
      onSubmit={(e) => { e.preventDefault(); onSubmit(new FormData(e.currentTarget).get('q').trim()); }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      <input name="q" key={value} defaultValue={value} placeholder={placeholder} aria-label="Search" />
    </form>
  );
}
