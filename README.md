# VibeMetricss

**Where drivers connect, plan drives and share the journey.**

A community website for people who love to drive: weekend drives, road trips, car talk, playlists and newly discovered places, shared by real drivers.

**Live site:** [vibemetricss.netlify.app](https://vibemetricss.netlify.app) · **Instagram:** [@vibemetricss](https://www.instagram.com/vibemetricss/) · **YouTube:** [@VibeMetricss](https://www.youtube.com/@VibeMetricss)

![VibeMetricss home page](docs/screenshot.png)

## What it does

- **A feed of real drive stories.** Each post can include route details (from → to, distance, region), YouTube videos, Instagram reels and Spotify playlists, embedded and playable in the post.
- **Topic filters and search** across Drives & Places, Road Safety, Car Talk, Playlists & Music, Trips & Meetups, Photos & Videos and Car Culture.
- **Community submissions.** Readers send in their own drives and get featured with credit.
- **Sharing built in:** share to WhatsApp, copy a link, or comment on the original Instagram or YouTube post.
- **A custom brand:** a wine, black and white theme, and an animated "VM" speedometer logo that revs up on load (it respects the reduce-motion setting).
- **Mobile-first.** Tested from 360 px phones up to desktop.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, React Router, Vite |
| Styling | Hand-written CSS with design tokens (no UI framework) |
| Hosting | Netlify (static hosting + CDN), deployed with the Netlify CLI |
| Embeds | YouTube (privacy-enhanced mode), Instagram embed, Spotify embed |
| Community app (in progress) | Node.js, Express, Socket.IO |

## Repository layout

The repo holds two apps that share one design system:

```
site/      The live public website: a static React app with no backend
  src/content.js   All posts, topics and social links (one file to edit)
  public/_headers  Security headers applied by Netlify
client/    Full community app, in progress: accounts, feed, comments, request-only chat
server/    Its API: Express + Socket.IO, JSON-file store (to be replaced by a database)
```

## Security and privacy

- **Strict Content Security Policy:** the browser only loads code from the site and from the trusted embed providers. Headers also block framing (clickjacking), MIME sniffing and unused browser permissions (camera, microphone, location), and force HTTPS.
- **The public site has no backend and no forms,** so there's nothing for a visitor to tamper with.
- **No personal data is collected.** No secrets are stored in the repo.
- **Community app:**
  - passwords are hashed with scrypt, and session tokens are stored only as hashes,
  - chat is request-only (nobody can message you until you accept),
  - members can block and report others, and posting is rate-limited,
  - photo location data (EXIF) is stripped on upload.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run site          # public site → http://localhost:5174
npm run site:build    # production build → site/dist
npm run dev           # community app (API + client) → http://localhost:5173
```

## Deploy

```bash
npm run deploy:preview   # build + deploy to a private preview URL
npm run deploy           # build + deploy to production
```

## Roadmap

- [ ] **Per-article view counts**, using Netlify Functions and anonymous, privacy-safe event logging
- [ ] **A data pipeline:** events, then Databricks (bronze/silver/gold medallion layers), then dashboards and "Trending this week" on the site
- [ ] Shareable link previews with an image, and proper post URLs that search engines can index
- [ ] Launch the community app: member profiles, comments, request-only chat, drive groups
- [ ] "VibeMetricss Wrapped": a yearly summary of each member's drives

## About

A personal project by [Anurudh Varma](https://github.com/anurudhvarma), built with AI pair-programming assistance (Claude Code). All drive content is original and shared with original upload dates.
