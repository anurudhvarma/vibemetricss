import { Link, useSearchParams } from 'react-router-dom';
import { CARS, FEATURES } from './cars.js';
import { CATEGORIES, PROFILES, compare } from './score.js';
import { SITE } from './content.js';
import { Media } from './components.jsx';

const dmUrl = SITE.instagramHandle ? `https://ig.me/m/${SITE.instagramHandle}` : '';
const carName = (car) => `${car.make} ${car.model}`;
const lakh = (n) => `₹${n.toFixed(2)} lakh`;

function priceRange(car) {
  const prices = car.variants.map((v) => v.price).filter((p) => typeof p === 'number');
  if (!prices.length) return '—';
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  return lo === hi ? lakh(lo) : `₹${lo.toFixed(2)} – ${hi.toFixed(2)} lakh`;
}

// "a=car-id~variant name" in the URL, so a comparison can be shared as a link.
function readPick(param) {
  if (!param) return { car: null, variant: null };
  const [carId, vName] = param.split('~');
  const car = CARS.find((c) => c.id === carId) || null;
  const variant = car ? car.variants.find((v) => v.name === vName) || car.variants[0] : null;
  return { car, variant };
}

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const a = readPick(params.get('a'));
  const b = readPick(params.get('b'));
  const profileId = params.get('for') || 'balanced';

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  if (CARS.length < 2) return <ComingSoon />;

  const ready = a.car && b.car && a.variant && b.variant;
  const result = ready ? compare(a, b, profileId) : null;

  return (
    <section className="container page compare-page">
      <p className="eyebrow">Compare cars</p>
      <h1>Two cars. One honest verdict.</h1>
      <p className="lead">Pick two cars and the variants you’re looking at, then tell us how you drive. The score changes with what matters to you.</p>

      <div className="compare-pickers">
        <Picker side="A" pick={a} other={b.car} onChange={(v) => set('a', v)} />
        <span className="compare-vs" aria-hidden="true">vs</span>
        <Picker side="B" pick={b} other={a.car} onChange={(v) => set('b', v)} />
      </div>

      <div className="compare-profiles">
        <span className="compare-label">I’m buying for</span>
        <div className="topic-bar" role="radiogroup" aria-label="Buyer profile">
          {PROFILES.map((p) => (
            <button key={p.id} role="radio" aria-checked={profileId === p.id} title={p.desc}
              className={`topic-pill ${profileId === p.id ? 'active' : ''}`} onClick={() => set('for', p.id === 'balanced' ? '' : p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {!ready ? (
        <div className="card compare-empty muted">Choose two cars above to see the comparison.</div>
      ) : (
        <>
          <Verdict a={a} b={b} r={result} />
          <ScoreBars a={a} b={b} r={result} />
          <SpecTable a={a} b={b} />
          <FeatureTable a={a} b={b} />
          <Variants a={a} b={b} />
          <Reviews a={a} b={b} />
          <Sources a={a} b={b} />
        </>
      )}

      <HowItWorks />
    </section>
  );
}

function Picker({ side, pick, other, onChange }) {
  return (
    <div className="card compare-picker">
      <span className="compare-label">Car {side}</span>
      <select aria-label={`Car ${side}`} value={pick.car?.id || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose a car…</option>
        {CARS.map((c) => (
          <option key={c.id} value={c.id} disabled={c.id === other?.id}>{carName(c)}</option>
        ))}
      </select>
      {pick.car && (
        <select aria-label={`Car ${side} variant`} value={pick.variant?.name || ''} onChange={(e) => onChange(`${pick.car.id}~${e.target.value}`)}>
          {pick.car.variants.map((v) => (
            <option key={v.name} value={v.name}>{v.name}{typeof v.price === 'number' ? ` · ${lakh(v.price)}` : ''}</option>
          ))}
        </select>
      )}
      {pick.car && <span className="muted small">Range: {priceRange(pick.car)} (ex-showroom)</span>}
    </div>
  );
}

function Verdict({ a, b, r }) {
  if (r.overallA === null) {
    return <div className="card compare-verdict"><p className="muted">There isn’t enough data on these two yet to score them fairly.</p></div>;
  }
  const win = r.winner === 'a' ? a : r.winner === 'b' ? b : null;
  const edges = r.winner === 'a' ? r.edgesA : r.edgesB;
  return (
    <div className="card compare-verdict">
      <div className="verdict-scores">
        <ScoreDial label={`${carName(a.car)} ${a.variant.name}`} score={r.overallA} lead={r.winner === 'a'} />
        <ScoreDial label={`${carName(b.car)} ${b.variant.name}`} score={r.overallB} lead={r.winner === 'b'} />
      </div>
      <div className="verdict-text">
        <p className="eyebrow">For a {r.profile.name.toLowerCase()} buyer</p>
        {win ? (
          <h2>Better fit: {carName(win.car)} {win.variant.name}</h2>
        ) : (
          <h2>Too close to call. Pick the one you enjoy driving.</h2>
        )}
        {win && edges.length > 0 && <p>It pulls ahead on <b>{joinList(edges)}</b>.</p>}
        {win && (r.winner === 'a' ? r.edgesB : r.edgesA).length > 0 && (
          <p className="muted">The {carName((r.winner === 'a' ? b : a).car)} still wins on {joinList(r.winner === 'a' ? r.edgesB : r.edgesA)}.</p>
        )}
        <p className="muted small">Scores are head-to-head out of 10, from {r.usedCount} of {CATEGORIES.length} categories. A test drive beats any score.</p>
      </div>
    </div>
  );
}

function ScoreDial({ label, score, lead }) {
  return (
    <div className={`score-dial ${lead ? 'lead' : ''}`}>
      <b>{score.toFixed(1)}</b>
      <span>{label}</span>
    </div>
  );
}

function ScoreBars({ a, b, r }) {
  return (
    <div className="card compare-section">
      <h2>Category scores</h2>
      <div className="score-legend small">
        <span><i className="dot a" /> {carName(a.car)}</span>
        <span><i className="dot b" /> {carName(b.car)}</span>
      </div>
      <div className="score-rows">
        {r.cats.map((c) => (
          <div key={c.id} className={`score-row ${c.a === null ? 'skipped' : ''}`}>
            <div className="score-name">
              <b>{c.name}</b>
              <span className="muted small">{c.a === null ? c.note : c.desc}{c.a !== null && c.weight > 0 ? ` · weight ${c.weight}` : ''}</span>
            </div>
            {c.a !== null && (
              <div className="score-bars">
                <Bar value={c.a} side="a" />
                <Bar value={c.b} side="b" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Bar({ value, side }) {
  return (
    <div className="bar">
      <span className="bar-track"><span className={`bar-fill ${side}`} style={{ width: `${value * 10}%` }} /></span>
      <em>{value.toFixed(1)}</em>
    </div>
  );
}

const SPEC_ROWS = [
  ['Ex-showroom price', (c, v) => (typeof v.price === 'number' ? lakh(v.price) : null), 'low'],
  ['Fuel', (c, v) => v.fuel],
  ['Engine', (c, v) => (v.engineCc ? `${v.engineCc} cc` : null)],
  ['Power', (c, v) => (v.powerPs ? `${v.powerPs} PS` : null), 'high', (c, v) => v.powerPs],
  ['Torque', (c, v) => (v.torqueNm ? `${v.torqueNm} Nm` : null), 'high', (c, v) => v.torqueNm],
  ['Gearbox', (c, v) => v.transmission],
  ['Claimed mileage', (c, v) => (v.mileage ? `${v.mileage} ${v.mileageUnit || 'kmpl'}` : null), 'high', (c, v) => v.mileage],
  ['Crash-test rating', (c) => (c.safety?.stars !== undefined ? `${c.safety.stars}★ ${c.safety.agency || ''}${c.safety.year ? ` (${c.safety.year})` : ''}` : null), 'high', (c) => c.safety?.stars],
  ['Boot space', (c) => (c.dims?.bootL ? `${c.dims.bootL} L` : null), 'high', (c) => c.dims?.bootL],
  ['Ground clearance', (c) => (c.dims?.groundClearanceMm ? `${c.dims.groundClearanceMm} mm` : null), 'high', (c) => c.dims?.groundClearanceMm],
  ['Wheelbase', (c) => (c.dims?.wheelbaseMm ? `${c.dims.wheelbaseMm} mm` : null), 'high', (c) => c.dims?.wheelbaseMm],
  ['Length × width × height', (c) => (c.dims?.lengthMm ? `${c.dims.lengthMm} × ${c.dims.widthMm || '—'} × ${c.dims.heightMm || '—'} mm` : null)],
  ['Kerb weight', (c) => (c.dims?.kerbKg ? `${c.dims.kerbKg} kg` : null)],
];

function SpecTable({ a, b }) {
  return (
    <div className="card compare-section">
      <h2>Specs</h2>
      <table className="compare-table">
        <thead><tr><th scope="col">Spec</th><th scope="col">{carName(a.car)}<small>{a.variant.name}</small></th><th scope="col">{carName(b.car)}<small>{b.variant.name}</small></th></tr></thead>
        <tbody>
          {SPEC_ROWS.map(([label, fmt, better, raw]) => {
            const va = fmt(a.car, a.variant);
            const vb = fmt(b.car, b.variant);
            if (va == null && vb == null) return null;
            let best = '';
            if (better && va != null && vb != null) {
              const x = raw ? raw(a.car, a.variant) : a.variant.price;
              const y = raw ? raw(b.car, b.variant) : b.variant.price;
              if (x !== y) best = (better === 'high' ? x > y : x < y) ? 'a' : 'b';
            }
            return (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td className={best === 'a' ? 'best' : ''}>{va ?? '—'}</td>
                <td className={best === 'b' ? 'best' : ''}>{vb ?? '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function FeatureTable({ a, b }) {
  const fa = new Set(a.variant.features || []);
  const fb = new Set(b.variant.features || []);
  return (
    <div className="card compare-section">
      <h2>Features in these variants</h2>
      <table className="compare-table features">
        <thead><tr><th scope="col">Feature</th><th scope="col">{carName(a.car)}</th><th scope="col">{carName(b.car)}</th></tr></thead>
        {FEATURES.map((g) => (
          <tbody key={g.group}>
            <tr className="group"><th colSpan={3} scope="colgroup">{g.group}</th></tr>
            {g.items.map(([key, label]) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                <td>{fa.has(key) ? <span className="yes" aria-label="Yes">✓</span> : <span className="no" aria-label="No">—</span>}</td>
                <td>{fb.has(key) ? <span className="yes" aria-label="Yes">✓</span> : <span className="no" aria-label="No">—</span>}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function Variants({ a, b }) {
  return (
    <div className="card compare-section">
      <h2>All variants and prices</h2>
      <div className="variant-cols">
        {[a, b].map((p) => (
          <div key={p.car.id}>
            <h3>{carName(p.car)}</h3>
            <ul className="variant-list">
              {p.car.variants.map((v) => (
                <li key={v.name} className={v.name === p.variant.name ? 'current' : ''}>
                  <span>{v.name}<small>{[v.fuel, v.transmission].filter(Boolean).join(' · ')}</small></span>
                  <b>{typeof v.price === 'number' ? lakh(v.price) : '—'}</b>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Reviews({ a, b }) {
  const any = [a, b].some((p) => p.car.reviews?.length || p.car.reviewVideo);
  if (!any) return null;
  return (
    <div className="card compare-section">
      <h2>What owners and reviewers say</h2>
      <p className="muted small">We link to reviews on their original sites rather than copying them, so you read them in full and in context.</p>
      <div className="variant-cols">
        {[a, b].map((p) => (
          <div key={p.car.id}>
            <h3>{carName(p.car)}</h3>
            {p.car.reviewVideo && <Media post={{ link: p.car.reviewVideo, title: `${carName(p.car)} review` }} />}
            {p.car.reviews?.length > 0 && (
              <ul className="review-links">
                {p.car.reviews.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label} ↗</a></li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Sources({ a, b }) {
  return (
    <div className="sources compare-sources">
      <b>Sources</b>
      <ul>
        {[a, b].flatMap((p) => (p.car.sources || []).map((s) => (
          <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
        )))}
      </ul>
      <p className="muted small">
        Last checked: {carName(a.car)} on {a.car.lastChecked || '—'}, {carName(b.car)} on {b.car.lastChecked || '—'}.
        Prices are ex-showroom and change often; on-road prices vary by city. Always confirm with the dealer.
      </p>
    </div>
  );
}

function HowItWorks() {
  return (
    <details className="card compare-how">
      <summary>How the score works</summary>
      <p>Every category is head-to-head: the stronger car gets 10 and the other gets a proportional score. The overall score is a weighted average, and the weights depend on who you’re buying for:</p>
      <table className="compare-table weights">
        <thead><tr><th scope="col">Category</th>{PROFILES.map((p) => <th key={p.id} scope="col">{p.name}</th>)}</tr></thead>
        <tbody>
          {CATEGORIES.map((c) => (
            <tr key={c.id}><th scope="row">{c.name}<small>{c.desc}</small></th>{PROFILES.map((p) => <td key={p.id}>{p.w[c.id]}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">Specs come from official brand websites and brochures, and every car lists its sources. If a number is missing for either car, that category is skipped for both rather than guessed. Spotted something wrong? Tell us and we’ll fix it.</p>
    </details>
  );
}

function ComingSoon() {
  return (
    <section className="container page narrow compare-page">
      <p className="eyebrow">Compare cars</p>
      <h1>Two cars. One honest verdict.</h1>
      <p className="lead">Pick two cars and the variants you’re considering, and we’ll put them side by side: prices across variants, engine specs, features, safety and space. Then we score them for how you actually drive.</p>
      <div className="card coming-card">
        <h2>Coming soon</h2>
        <ul>
          <li>Every variant and its ex-showroom price</li>
          <li>Engine, gearbox, mileage, safety rating and dimensions</li>
          <li>Which features each variant actually gets</li>
          <li>A score out of 10 that changes with what matters to you: city, highway, family or budget</li>
          <li>Links to genuine owner reviews and review videos</li>
        </ul>
        <p className="muted small">We’re adding cars one at a time and checking every number against official sources.</p>
        {dmUrl && <p><a className="btn sm" href={dmUrl} target="_blank" rel="noopener noreferrer">Tell us which two cars to compare first</a></p>}
      </div>
      <HowItWorks />
      <p><Link to="/" className="link">← Back to the feed</Link></p>
    </section>
  );
}

function joinList(items) {
  const xs = items.map((s) => s.toLowerCase());
  return xs.length <= 1 ? xs[0] || '' : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}
