// =====================================================================
//  VIBEMETRICS — WEBSITE CONTENT
//  This is the only file you need to edit to change what the site shows.
// =====================================================================

export const SITE = {
  name: 'VibeMetricss',
  tagline: 'Where drivers connect, plan drives and share the journey.',
  intro: 'A community for people who love to drive. Share your weekend drives and road trips, talk cars, swap playlists, discover new places — and find like-minded people to drive with.',

  // Fill these in to switch on the buttons around the site. Leave '' to hide a button.
  instagramHandle: 'vibemetricss',   // without the @
  youtubeHandle: 'VibeMetricss',     // without the @  → youtube.com/@VibeMetricss
  submitFormUrl: '',     // e.g. a Google Form link where people can send you their drives
  whatsappCommunityUrl: '', // e.g. a WhatsApp Community / channel invite link
  contactEmail: '',      // e.g. 'hello@vibemetrics.in'
};

export const TOPICS = [
  { id: 'drives', name: 'Drives & Places', desc: 'Good roads, routes and places worth the drive.' },
  { id: 'road-safety', name: 'Road Safety', desc: 'Tips, rules and lessons that keep everyone safe.' },
  { id: 'car-talk', name: 'Car Talk', desc: 'Buying, owning and looking after your car.' },
  { id: 'music', name: 'Playlists & Music', desc: 'Songs and playlists for the road.' },
  { id: 'trips', name: 'Trips & Meetups', desc: 'Trip plans, checklists and drives to join.' },
  { id: 'media', name: 'Photos & Videos', desc: 'Scenic shots, car photos and clips.' },
  { id: 'culture', name: 'Car Culture', desc: 'Games, music and pop culture with cars at the heart.' },
];

// ---------------------------------------------------------------------
//  POSTS — newest are shown first (sorted by `date`).
//
//  Copy this template to add a post:
//  {
//    id: 'short-unique-name',        // used in the link, e.g. #/p/short-unique-name
//    topic: 'drives',                // one of the TOPICS ids above
//    title: 'Your title',
//    date: '2026-11-03',             // YYYY-MM-DD
//    body: `Your text. Leave a blank line between paragraphs.`,
//    instagram: 'https://www.instagram.com/p/XXXXXXXX/', // optional — shows your Instagram post
//    image: 'images/my-photo.jpg',   // optional — put the photo in site/public/images/
//    link: '',                       // optional — YouTube or Spotify links play inside the post
//    drive: { from: '', to: '', distanceKm: 0, region: '', bestSeason: '', roadScore: 0 }, // optional, drives only
//                                      ↑ a number (150) or an approximate text ('~60–70')
//    featured: false,                // true = pinned to the top
//    sources: [{ name: 'Site name', url: 'https://…' }], // optional — shown at the end of the article
//  },
//
//  In `body`, start a paragraph with "## " to make it a section heading.
//
//  Posts sent in by the community: add who shared it, and the post is credited to them
//  (only add what they agreed to have shown):
//    submittedBy: { name: 'Rahul', instagram: 'rahul.drives' },
// ---------------------------------------------------------------------

export const POSTS = [
  {
    id: 'nandi-hills-weekend-drive',
    topic: 'drives',
    title: 'A chill drive to Nandi Hills with my new car',
    date: '2025-09-24', // YouTube upload date (IST)
    featured: true,
    link: 'https://www.youtube.com/watch?v=XCfCbD_5bIA',
    drive: { from: 'Bengaluru', to: 'Nandi Hills', region: 'South' },
    body: `So I had just bought my brand new car, and like every Bangalorean, the first thing I wanted to do was take it to Nandi Hills.

The plan was simple. Get away from the traffic and the headaches of the city, and just go for a chill, peaceful, relaxed drive to actually understand the car. How it steers, how it feels, and how it behaves once you’re out of the usual stop-and-go mess.

Also, Nandi happens to be my favourite place to go to on weekends, so it was kind of an obvious choice.

The first half of the drive was all about taking it easy and getting comfortable. By the second half, I knew the car a little better and let it open up a bit, which honestly just made me like it even more.

The car is a Hyundai i20 N Line, and I shot this in 4K POV on a GoPro 12. Put your headphones on and come along for the drive.`,
  },
  {
    id: 'gta-6-launch-week',
    topic: 'culture',
    title: 'GTA 6 is finally out, and the internet went crazy',
    date: '2026-11-22',
    link: 'https://open.spotify.com/album/5BYKG4MHfySZthe2W6r7n4',
    body: `So GTA 6 is finally out. After years of waiting and more than one delay, Rockstar launched it on 19 November 2026 for PS5 and Xbox Series X|S, and honestly, the whole internet just stopped for it.

## The first day was insane
According to Rockstar and Take-Two, the game made about $3.79 billion in its first 24 hours, which they’re calling the biggest entertainment launch ever. Just for comparison, GTA 5 made roughly $800 million on its first day back in 2013. They also said around 32.5 million copies were sold before the game was even out.

## Streamers basically stopped sleeping
The craziest part for me was the streamers. IShowSpeed went live and played for roughly 52 and a half hours to finish the story, without sleeping. Somewhere around the 43-hour mark a glitch almost wiped his progress, but he managed to load an 88% save and kept going. When the credits finally rolled, he was literally in tears, saying it’s the best game ever. His first two GTA 6 streams alone crossed 100 million views.

He wasn’t the only one either. BrycexD, a streamer from New Zealand, claims he finished the story in under 40 hours, mostly because the game unlocked earlier in his time zone. And Kai Cenat had already promised a full 100% completion marathon.

## Miami actually became Vice City
The promotions were next level. Miami was turned into Vice City for real. A huge “Welcome to Vice City” sign went up on the roof of the Kaseya Center, and the Miami Heat played as “Vice City” in special uniforms the night before launch. The gameplay showcase premiered on Netflix before it even hit YouTube, and brands jumped in too, from Popeyes’ “Spicy City” sandwich to KFC Australia holding a fake funeral for a character that doesn’t even exist.

## Travis Scott and the celebrity hype
Travis Scott was right in the middle of all of it. Fans had been decoding his hints for over a year, from a “GTA VI” licence plate in one of his music videos to some cryptic Rockstar-tagged artwork in September. Then, a few days before launch, he posted what looked like an unopened copy of the game, and the internet went off with “Travis Scott got GTA 6 before GTA 6” jokes.

Turns out it was real. His new track “RHYNO” is on the official album, and he was also lined up to co-headline Grand Theft Auto VI: The Festival in Miami with Cardi B.

## GTA 6: The Album
For me, music has always been half of what makes GTA special, and this time Rockstar dropped a full album along with the game. Grand Theft Auto VI: The Album has 34 original tracks, and it’s out on all the major streaming platforms, plus limited-edition CDs and vinyl.

The line-up is stacked: Travis Scott, Dua Lipa, Playboi Carti, JENNIE, Lana Del Rey, Morgan Wallen, Burna Boy, Gunna, Cardi B, PinkPantheress, Fred again.., Kali Uchis, Don Toliver, Keith Richards and a lot more. You can play the whole album right below.

## My take
GTA was always as much about the driving as it was about the chaos. Just cruising around the city with the radio on was half the fun. And with a soundtrack like this, I’m pretty sure a few of these songs are going to end up on my road-trip playlists too.`,
    sources: [
      { name: 'Forbes — GTA 6 raked in $3.8 billion on its first day', url: 'https://www.forbes.com/sites/antoniopequenoiv/2026/11/20/gta-6-raked-in-38-billion-sales-on-first-day-the-largest-entertainment-launch-ever/' },
      { name: 'Deadline — GTA VI first-day sales near $4 billion', url: 'https://deadline.com/2026/11/gta6-first-day-sales-4-billion-1237230465/' },
      { name: 'Win.gg — IShowSpeed beats GTA 6 after 52+ hour stream', url: 'https://win.gg/ishowspeed-beats-gta-6-52-hour-stream/' },
      { name: 'Baller Alert — BrycexD claims he was first to beat GTA 6', url: 'https://balleralert.com/brycexd-first-to-beat-gta-6/' },
      { name: 'VICE — GTA 6 marketing turns Miami into Vice City', url: 'https://www.vice.com/en/article/gta-6-marketing-miami-vice-city/' },
      { name: 'Billboard — Travis Scott shows off a copy of GTA 6 before release', url: 'https://www.billboard.com/music/rb-hip-hop/travis-scott-grand-theft-auto-6-unopened-copy-1236379418/' },
      { name: 'Game Informer — Grand Theft Auto VI: The Album is now available', url: 'https://gameinformer.com/2026/11/20/grand-theft-auto-vi-the-album-is-now-available' },
    ],
  },
  {
    id: 'gallardo-huracan-bangalore',
    topic: 'media',
    title: 'Bangalore traffic never disappoints',
    date: '2026-05-25', // Instagram post date
    instagram: 'https://www.instagram.com/reel/DYwxxOtTq-O/',
    body: `If there’s one thing about Bangalore traffic, it’s that it never disappoints. You’re stuck in the usual chaos, inching forward bit by bit, and then out of nowhere you spot something that makes the whole jam worth it.

This time it was not one but two Lamborghinis, a Gallardo and a Huracán, one red and one yellow, just sitting in the same traffic as the rest of us. And yes, for once, the red one wasn’t a Ferrari.

Shot POV from my i20 N Line.`,
  },
  {
    id: 'vatadahosahalli-lake',
    topic: 'drives',
    title: 'A quiet weekend drive to Vatadahosahalli Lake',
    date: '2026-05-05', // Instagram post date
    instagram: 'https://www.instagram.com/reel/DX9pJ0ITR6Z/',
    drive: { from: 'Central Bangalore', to: 'Vatadahosahalli Lake', distanceKm: '~60–70', region: 'South' },
    body: `Vatadahosahalli Lake is one of my go-to weekend spots. It’s roughly a 60–70 km drive from central Bangalore, so it’s far enough to feel like you’ve actually left the city behind, but close enough for an easy weekend plan.

I took the i20 N Line out for another weekend drive, and honestly, I think I did pretty well capturing this one.

If you’re looking for somewhere new to drive to this weekend, add this one to your list.`,
  },
  {
    id: 'nandi-hills-ferrari-surprise',
    topic: 'media',
    title: 'Another Nandi drive (wait till the end)',
    date: '2025-09-26', // YouTube upload date (IST)
    link: 'https://www.youtube.com/watch?v=Vs01xe7KdQc',
    body: `Another weekend, another easy drive around Nandi Hills. Just me, the i20 N Line and the road, with a few nice cars spotted along the way.

And then, right at the end of the drive, there was this really beautiful Ferrari. I won’t say more, just watch till the last few seconds.

Shot POV on a GoPro 12.`,
  },
  {
    id: 'hayabusa-spotting-nandi-hills',
    topic: 'media',
    title: 'You never know what you’ll spot on a Nandi drive',
    date: '2025-09-24', // YouTube upload date (IST)
    link: 'https://www.youtube.com/watch?v=jDN23SsRn0M',
    body: `This one is again from a weekend drive near Nandi Hills. The roads out there are always full of little surprises, and this time it was a few superbikes. Hayabusas, to be specific.

Just a small video, shot POV from my i20 N Line on a GoPro 12.`,
  },
];
