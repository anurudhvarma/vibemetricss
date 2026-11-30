// SAMPLE content so the site looks alive while you test it.
// Every sample user/post is tagged `sample: true`. Remove all of it before
// launch with:  npm run clear-samples
// Sample accounts can log in with DEMO_PASSWORD (disabled when NODE_ENV=production).
import { hashPassword } from './passwords.js';

export const DEMO_PASSWORD = 'drive1234';

const DAY = 86400000;
const ago = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 3600000).toISOString();

export function seed() {
  const users = [
    { id: 'u_ghat', username: 'rohan', displayName: 'Rohan K.', car: 'Mahindra Thar 2022', city: 'Pune', bio: 'Monsoon ghats every weekend from June to September.' },
    { id: 'u_coast', username: 'meera', displayName: 'Meera S.', car: 'Hyundai i20 N Line', city: 'Chennai', bio: 'ECR at sunrise, filter coffee at the end of it.' },
    { id: 'u_torque', username: 'tanvi', displayName: 'Tanvi R.', car: 'Skoda Slavia 1.5 TSI', city: 'Bengaluru', bio: 'Weekend dawn runs and too many dashcam clips.' },
    { id: 'u_hills', username: 'harsh', displayName: 'Harsh M.', car: 'Toyota Fortuner 2019', city: 'Chandigarh', bio: 'Done Manali–Leh four times. Ask me anything.' },
    { id: 'u_ne', username: 'iba', displayName: 'Iba L.', car: 'Maruti Suzuki Brezza', city: 'Shillong', bio: 'Showing people why the Northeast has the best roads in India.' },
    { id: 'u_safe', username: 'arjun', displayName: 'Arjun P.', car: 'Tata Nexon EV', city: 'Hyderabad', bio: 'Defensive driving instructor on weekends.' },
  ].map((u, i) => ({ ...u, sample: true, password: hashPassword(DEMO_PASSWORD), createdAt: ago(120 - i * 10) }));

  const P = (id, topic, authorId, daysAgo, votes, title, body, extra = {}) =>
    ({ id, topic, authorId, createdAt: ago(daysAgo, id.length), votes, title, body, link: '', image: '', drive: null, sample: true, ...extra });

  const posts = [
    P('p_ecr', 'drives', 'u_coast', 1, ['u_ghat', 'u_torque', 'u_ne', 'u_safe'],
      'Chennai to Puducherry on the East Coast Road — leave at 5 AM, thank me later',
      `Did this again last Sunday. Leave the city by 5 and you get the sunrise over the sea near Kovalam with almost no traffic.

ECR is mostly smooth two-to-four lane road. Watch for buses and two-wheelers near the towns. Mahabalipuram is about an hour out — stop at the Shore Temple while the light is soft.

Reach Puducherry by breakfast, park near the promenade and walk the French Quarter. Easy, relaxing, perfect first long drive.`,
      { drive: { from: 'Chennai', to: 'Puducherry', distanceKm: 150, region: 'South', bestSeason: 'Nov – Feb', roadScore: 5 }, hue: 200 }),

    P('p_leh', 'drives', 'u_hills', 4, ['u_ghat', 'u_torque', 'u_coast', 'u_ne', 'u_safe'],
      'Manali to Leh: what I wish I knew before my first time',
      `Split it into two days with a night halt at Jispa or Sarchu. Spend a day in Manali before you start so your body adjusts — altitude is the real challenge, not the car.

Expect fresh tarmac, broken stretches and water crossings. Cross water early in the day when flows are lower. Fuel stops are few after the Lahaul side, so fill up whenever you can.

Keep one spare day each way for landslides. Worth every kilometre.`,
      { drive: { from: 'Manali', to: 'Leh', distanceKm: 430, region: 'North', bestSeason: 'Jun – Sep', roadScore: 5 }, hue: 25 }),

    P('p_lonavala', 'drives', 'u_ghat', 6, ['u_coast', 'u_hills'],
      'Skip the expressway: the old Mumbai–Pune highway in the monsoon',
      `Once you climb past Khopoli, the old road winds up the Khandala ghat and waterfalls appear on every other bend. Visibility drops fast when the clouds roll in — headlights on, speed down on the hairpins. Go on a weekday if you can.`,
      { drive: { from: 'Mumbai', to: 'Lonavala', distanceKm: 85, region: 'West', bestSeason: 'Jun – Sep', roadScore: 4 }, hue: 140 }),

    P('p_sohra', 'drives', 'u_ne', 2, ['u_coast', 'u_safe', 'u_hills'],
      'Shillong to Sohra — literally driving through clouds',
      `The plateau road from Shillong to Sohra has deep valleys on one side and on a misty day you are driving inside a cloud. Fog lamps help. Weather changes in minutes here, so keep extra time and a jacket.`,
      { drive: { from: 'Shillong', to: 'Sohra', distanceKm: 55, region: 'Northeast', bestSeason: 'Oct – May', roadScore: 4 }, hue: 260 }),

    P('p_gap', 'road-safety', 'u_safe', 0.5, ['u_coast', 'u_ghat', 'u_torque', 'u_hills', 'u_ne'],
      'The 3-second rule (and why it should be 6 in the rain)',
      `Pick a fixed point like a sign board. When the car ahead passes it, count "one-thousand-one, one-thousand-two, one-thousand-three". If you reach the sign before you finish, you are too close.

In rain, double it. Most highway pile-ups happen because nobody had room to stop. Tailgating does not get you there faster — it just removes your margin for error.`),

    P('p_ghat_rules', 'road-safety', 'u_hills', 3, ['u_ghat', 'u_safe', 'u_ne'],
      'Ghat road etiquette everyone should know',
      `1. Vehicles going uphill generally get the right of way on narrow stretches — it is harder for them to restart on a slope.
2. Use engine braking going downhill. Low gear, not constant brakes.
3. Honk before blind hairpins.
4. Never overtake on a blind bend, no matter how slow the truck is.
5. Pull over somewhere safe if a queue builds up behind you.`),

    P('p_highbeam', 'road-safety', 'u_torque', 7, ['u_safe'],
      'Can we talk about high beams on highways at night?',
      `Every second car coming the other way has high beams on. It blinds you for a few seconds every time. Dip your lights for oncoming traffic and when following another car. If someone does not dip, look at the left edge of the road, not into their lights.`),

    P('p_suv', 'car-talk', 'u_coast', 1.5, ['u_ghat', 'u_torque'],
      'Creta vs Seltos vs Grand Vitara for mostly highway use?',
      `Upgrading from a hatchback. About 70% of my driving is highway — Chennai to Bengaluru and Madurai runs. Which would you pick for comfort, stability at speed and mileage? Owners, please chime in.`),

    P('p_gearbox', 'car-talk', 'u_ghat', 5, ['u_coast', 'u_safe'],
      'AMT, CVT, DCT or torque converter — what is actually best for city + ghats?',
      `Answers online are always one-liners. If you own an automatic, tell us the gearbox, how it handles stop-go traffic, and how it behaves on steep climbs and descents.`),

    P('p_coating', 'car-talk', 'u_ne', 9, ['u_torque'],
      'Is ceramic coating worth it if the car is parked outside?',
      `Car is parked in the open and gets a lot of rain. Is ceramic coating worth the money, or is a good wax and regular washing enough? How long has your coating actually lasted?`),

    P('p_monsoon_list', 'music', 'u_ghat', 2.5, ['u_coast', 'u_torque', 'u_hills'],
      'My monsoon ghat playlist — 8 songs that never get skipped',
      `Phir Se Ud Chala — Mohit Chauhan
Safarnama — Lucky Ali
Yeh Haseen Vadiyan — S. P. Balasubrahmanyam, K. S. Chithra
Tum Se Hi — Mohit Chauhan
Ilahi — Arijit Singh
Musafir Hoon Yaaron — Kishore Kumar
Kho Gaye Hum Kahan — Jasleen Royal, Prateek Kuhad
Dil Chahta Hai — Shankar Mahadevan

What would you add?`),

    P('p_night', 'music', 'u_torque', 8, ['u_ne'],
      'Songs for a quiet night drive home?',
      `Looking for calm, not sleepy. Currently on rotation: Kasoor by Prateek Kuhad and Midnight City by M83. Drop yours — Spotify links welcome.`),

    P('p_nandi', 'trips', 'u_torque', 0.8, ['u_coast', 'u_safe'],
      'Sunday dawn run to Nandi Hills — Bengaluru folks, join in',
      `Relaxed convoy this Sunday, starting 5 AM from Hebbal. No racing — just a good drive, breakfast and photos. Comment if you want in and send me a chat request for the details.`),

    P('p_spiti', 'trips', 'u_ne', 3.5, ['u_hills'],
      'Planning Spiti in June — looking for 1–2 cars to convoy with',
      `Planning 10 days from Chandigarh, going in via Shimla and coming out through Kunzum and Manali. Two of us in a Brezza. Would love another car or two for safety on the remote stretches.`),
  ];

  const C = (id, postId, authorId, daysAgo, body, parentId = null) => ({ id, postId, authorId, body, parentId, createdAt: ago(daysAgo) });
  const comments = [
    C('c1', 'p_ecr', 'u_torque', 0.9, 'Did this last month. The sunrise near Kovalam was unreal.'),
    C('c2', 'p_ecr', 'u_ghat', 0.8, 'Any breakfast places in Puducherry that open early?'),
    C('c3', 'p_ecr', 'u_coast', 0.7, 'Most cafés near the promenade open by 7:30. Plenty of options!', 'c2'),
    C('c4', 'p_leh', 'u_ne', 3.5, 'Saving this. Diesel or petrol better up there?'),
    C('c5', 'p_leh', 'u_hills', 3.4, 'Both are fine if the car is serviced. Carry a spare fuel can either way.', 'c4'),
    C('c6', 'p_gap', 'u_ghat', 0.4, 'This should be taught in every driving school.'),
    C('c7', 'p_gap', 'u_coast', 0.3, 'The rain part is so important. Saw a pile-up on the expressway last year exactly like this.'),
    C('c8', 'p_suv', 'u_torque', 1.2, 'Test drive all three on the same stretch. Hybrid Vitara wins on mileage, the turbo petrols are more fun.'),
    C('c9', 'p_suv', 'u_hills', 1.1, 'Do not ignore seat comfort. On long runs that matters more than the spec sheet.'),
    C('c10', 'p_gearbox', 'u_torque', 4.5, 'DCT owner. Brilliant on the highway and in the ghats with manual mode. A little jerky in crawling traffic.'),
    C('c11', 'p_monsoon_list', 'u_coast', 2.2, 'Adding "Ilahi" to everything. Great list!'),
    C('c12', 'p_nandi', 'u_coast', 0.6, 'Not in Bengaluru this weekend, but post photos!'),
    C('c13', 'p_spiti', 'u_hills', 3.2, 'Did this route last year. Happy to share notes — send me a request.'),
    C('c14', 'p_ghat_rules', 'u_safe', 2.8, 'Point 2 saves brakes and lives. Good list.'),
  ];

  // One accepted chat between two sample members, to show what a conversation looks like.
  const connections = [
    { id: 'k_1', fromId: 'u_ne', toId: 'u_hills', status: 'accepted', intro: 'Hi Harsh! Saw your comment on my Spiti post — would love your route notes.', createdAt: ago(3.1), respondedAt: ago(3), lastRead: {} },
  ];
  const messages = [
    { id: 'dm1', connectionId: 'k_1', authorId: 'u_ne', body: 'Hi Harsh! Saw your comment on my Spiti post — would love your route notes.', createdAt: ago(3.1) },
    { id: 'dm2', connectionId: 'k_1', authorId: 'u_hills', body: 'Sure! Do Kaza first, then Kunzum. Check road status the day before — it changes fast.', createdAt: ago(3) },
  ];

  return { users, sessions: {}, posts, comments, connections, messages, blocks: [], reports: [] };
}
