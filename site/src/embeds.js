// Turns pasted links into embeddable players.

export function parseLink(link) {
  if (!link) return null;
  let u;
  try { u = new URL(link); } catch { return null; }
  const host = u.hostname.replace(/^(www\.|m\.)/, '');

  let yt = null;
  if (host === 'youtu.be') yt = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com') {
    if (u.pathname === '/watch') yt = u.searchParams.get('v');
    else yt = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?#]+)/)?.[1];
  }
  if (yt && /^[A-Za-z0-9_-]{6,20}$/.test(yt)) {
    return { provider: 'youtube', url: `https://www.youtube-nocookie.com/embed/${yt}`, thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` };
  }

  if (host === 'open.spotify.com') {
    const m = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(playlist|track|album|artist|episode|show)\/([A-Za-z0-9]{10,40})/);
    if (m) return { provider: 'spotify', kind: m[1], url: `https://open.spotify.com/embed/${m[1]}/${m[2]}` };
  }
  return { provider: 'link', domain: host };
}

/** Normalises an Instagram post/reel link to its permalink, or null. */
export function instagramPermalink(link) {
  if (!link) return null;
  const m = String(link).match(/instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(p|reel|tv)\/([A-Za-z0-9_-]+)/);
  return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : null;
}
