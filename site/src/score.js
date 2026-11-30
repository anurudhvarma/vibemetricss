// Head-to-head scoring for two car variants.
//
// Each category compares the two cars directly: the stronger one gets 10 and the other
// gets a proportional score (e.g. 100 PS vs 120 PS → 8.3 vs 10). The overall score is a
// weighted average, with weights from the buyer profile. A category is skipped for both
// cars when either car is missing the data, so nothing is guessed.

export const CATEGORIES = [
  { id: 'value', name: 'Value for money', desc: 'Features you get for every lakh you spend.' },
  { id: 'performance', name: 'Performance', desc: 'Power and torque, per tonne when kerb weight is known.' },
  { id: 'efficiency', name: 'Efficiency', desc: 'Claimed mileage. Only compared when both use the same fuel unit.' },
  { id: 'safety', name: 'Safety', desc: 'Crash-test stars plus key safety features.' },
  { id: 'features', name: 'Features', desc: 'How many of the listed features this variant has.' },
  { id: 'space', name: 'Space & practicality', desc: 'Wheelbase, boot space and ground clearance.' },
  { id: 'price', name: 'Affordability', desc: 'Lower ex-showroom price scores higher.' },
];

export const PROFILES = [
  { id: 'balanced', name: 'Balanced', desc: 'A bit of everything.',
    w: { value: 2, performance: 2, efficiency: 2, safety: 2, features: 2, space: 2, price: 2 } },
  { id: 'city', name: 'City commuter', desc: 'Traffic, parking, fuel bills.',
    w: { value: 2, performance: 1, efficiency: 3, safety: 2, features: 2, space: 1, price: 2 } },
  { id: 'enthusiast', name: 'Highway & enthusiast', desc: 'Long drives and a car that pulls.',
    w: { value: 1, performance: 3, efficiency: 1, safety: 3, features: 1, space: 1, price: 1 } },
  { id: 'family', name: 'Family', desc: 'Space, safety and comfort first.',
    w: { value: 2, performance: 1, efficiency: 2, safety: 3, features: 2, space: 3, price: 1 } },
  { id: 'budget', name: 'Budget first', desc: 'Every rupee counts.',
    w: { value: 3, performance: 1, efficiency: 2, safety: 2, features: 1, space: 1, price: 3 } },
];

const SAFETY_KEYS = ['airbags-6', 'esc', 'hill-assist', 'tpms', 'isofix', 'rear-camera', 'camera-360', 'adas', 'rear-disc'];
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

// Raw "higher is better" metric for each category, or null if unknown.
function metrics(car, v) {
  const d = car.dims || {};
  const feats = v.features || [];
  const power = num(v.powerPs);
  const torque = num(v.torqueNm);
  const kerb = num(d.kerbKg);
  const perf = power !== null && torque !== null
    ? (kerb ? (power / kerb) * 1000 * 0.6 + (torque / kerb) * 1000 * 0.4 : power * 0.6 + torque * 0.4)
    : null;
  const stars = num(car.safety?.stars);
  const safetyFeats = feats.filter((f) => SAFETY_KEYS.includes(f)).length;
  const space = num(d.wheelbaseMm) !== null && num(d.bootL) !== null
    ? d.wheelbaseMm / 2500 + d.bootL / 350 + (num(d.groundClearanceMm) ?? 170) / 170
    : null;
  return {
    value: num(v.price) && v.features ? (feats.length + 1) / v.price : null,
    performance: perf,
    efficiency: num(v.mileage),
    safety: stars !== null ? stars * 2 + safetyFeats * 0.5 : null,
    features: v.features ? feats.length : null,
    space,
    price: num(v.price),
    unit: v.mileageUnit || 'kmpl',
    perTonne: Boolean(kerb),
  };
}

/**
 * Compare two picks ({ car, variant }) under a profile.
 * Returns per-category scores, overall scores, the winner, and short reasons.
 */
export function compare(a, b, profileId = 'balanced') {
  const profile = PROFILES.find((p) => p.id === profileId) || PROFILES[0];
  const ma = metrics(a.car, a.variant);
  const mb = metrics(b.car, b.variant);
  // Performance is only fair per tonne if both have kerb weight; otherwise use raw numbers for both.
  if (ma.perTonne !== mb.perTonne) {
    const raw = (v) => (num(v.powerPs) !== null && num(v.torqueNm) !== null ? v.powerPs * 0.6 + v.torqueNm * 0.4 : null);
    ma.performance = raw(a.variant);
    mb.performance = raw(b.variant);
  }

  const cats = CATEGORIES.map((c) => {
    let x = ma[c.id];
    let y = mb[c.id];
    let note = '';
    if (c.id === 'efficiency' && x !== null && y !== null && ma.unit !== mb.unit) {
      x = y = null;
      note = `Skipped: different fuel types (${ma.unit} vs ${mb.unit}).`;
    }
    if (x === null || y === null || x <= 0 || y <= 0) {
      return { ...c, a: null, b: null, weight: 0, note: note || 'Skipped: not enough data for both cars.' };
    }
    const lowerBetter = c.id === 'price';
    const sa = lowerBetter ? (10 * Math.min(x, y)) / x : (10 * x) / Math.max(x, y);
    const sb = lowerBetter ? (10 * Math.min(x, y)) / y : (10 * y) / Math.max(x, y);
    return { ...c, a: round(sa), b: round(sb), weight: profile.w[c.id] || 0, note };
  });

  const used = cats.filter((c) => c.weight > 0 && c.a !== null);
  const total = used.reduce((s, c) => s + c.weight, 0);
  const overallA = total ? round(used.reduce((s, c) => s + c.a * c.weight, 0) / total) : null;
  const overallB = total ? round(used.reduce((s, c) => s + c.b * c.weight, 0) / total) : null;

  let winner = null;
  if (overallA !== null && Math.abs(overallA - overallB) >= 0.2) winner = overallA > overallB ? 'a' : 'b';

  // Reasons: the categories with the biggest weighted gap in each car's favour.
  const edges = (side) => used
    .map((c) => ({ name: c.name, gap: (side === 'a' ? c.a - c.b : c.b - c.a) * c.weight }))
    .filter((e) => e.gap >= 0.5)
    .sort((p, q) => q.gap - p.gap)
    .slice(0, 3)
    .map((e) => e.name);

  return { profile, cats, overallA, overallB, winner, edgesA: edges('a'), edgesB: edges('b'), usedCount: used.length };
}

const round = (n) => Math.round(n * 10) / 10;
