// Turns a pasted link into something we can show inline (YouTube / Spotify),
// or just a tidy domain label for any other link.

export function parseEmbed(link) {
  if (!link) return null;
  let u;
  try { u = new URL(link); } catch { return null; }
  const host = u.hostname.replace(/^(www\.|m\.)/, '');

  let yt = null;
  if (host === 'youtu.be') yt = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'music.youtube.com') {
    if (u.pathname === '/watch') yt = u.searchParams.get('v');
    else {
      const m = u.pathname.match(/^\/(shorts|embed|live)\/([^/?#]+)/);
      if (m) yt = m[2];
    }
  }
  if (yt && /^[A-Za-z0-9_-]{6,20}$/.test(yt)) {
    return {
      provider: 'youtube',
      url: `https://www.youtube-nocookie.com/embed/${yt}`,
      thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
    };
  }

  if (host === 'open.spotify.com') {
    const m = u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(playlist|track|album|artist|episode|show)\/([A-Za-z0-9]{10,40})/);
    if (m) return { provider: 'spotify', kind: m[1], url: `https://open.spotify.com/embed/${m[1]}/${m[2]}` };
  }
  return null;
}

export function linkDomain(link) {
  try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return ''; }
}

/** Checks magic bytes so only real images get stored. */
export function imageExtension(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}
