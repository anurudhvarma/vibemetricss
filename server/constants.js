export const TAGLINE = 'Where drivers connect, plan drives and share the journey.';

// Topics are the feed filters. Order here = order on the site.
export const TOPICS = [
  { id: 'drives', name: 'Drives & Places', desc: 'Good roads, routes and places worth the drive.' },
  { id: 'road-safety', name: 'Road Safety', desc: 'Tips, rules, close calls and lessons learned.' },
  { id: 'car-talk', name: 'Car Queries', desc: 'Buying advice, ownership, maintenance and mods.' },
  { id: 'music', name: 'Playlists & Music', desc: 'Songs and Spotify playlists for the road.' },
  { id: 'trips', name: 'Trips & Meetups', desc: 'Plan drives, find a convoy, organise meetups.' },
  { id: 'media', name: 'Photos & Videos', desc: 'Car photos, scenic shots and dashcam clips.' },
];

export const REGIONS = ['North', 'South', 'East', 'West', 'Northeast', 'Central'];

export const REPORT_REASONS = [
  'Spam or self-promotion',
  'Harassment or hate',
  'Dangerous or illegal driving',
  'Scam or fraud',
  'Something else',
];

export const LIMITS = {
  postsPerHour: 10,
  commentsPer10Min: 30,
  chatRequestsPerDay: 10,
  declineCooldownDays: 30,
};
