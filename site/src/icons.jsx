// One-colour brand glyphs (Instagram, YouTube, Spotify). They use `currentColor`,
// so they take the colour of the text/button they sit in.

export function InstagramIcon({ size = 16 }) {
  return (
    <svg className="brand-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.3" cy="6.7" r="1.25" fill="currentColor" />
    </svg>
  );
}

export function YouTubeIcon({ size = 16 }) {
  return (
    <svg className="brand-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        fillRule="evenodd"
        fill="currentColor"
        d="M21.58 7.19a2.6 2.6 0 0 0-1.83-1.84C18.13 4.9 12 4.9 12 4.9s-6.13 0-7.75.45A2.6 2.6 0 0 0 2.42 7.2C2 8.83 2 12 2 12s0 3.17.42 4.81a2.6 2.6 0 0 0 1.83 1.84c1.62.45 7.75.45 7.75.45s6.13 0 7.75-.45a2.6 2.6 0 0 0 1.83-1.84C22 15.17 22 12 22 12s0-3.17-.42-4.81ZM10 15.1V8.9l5.3 3.1L10 15.1Z"
      />
    </svg>
  );
}

export function SpotifyIcon({ size = 16 }) {
  return (
    <svg className="brand-icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <circle cx="12" cy="12" r="9.6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M7.2 9.6c3.3-1 6.9-.7 9.8 1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7.7 12.6c2.7-.8 5.4-.5 7.8.9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8.3 15.4c2.1-.6 4.1-.4 5.9.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
