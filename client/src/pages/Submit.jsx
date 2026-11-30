import { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api, useMeta } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Field, LoginPrompt } from '../components/ui.jsx';
import { resizeImage } from '../utils.js';

const HINTS = {
  drives: { title: 'e.g. Mumbai to Lonavala via the old ghat road', body: 'Where does it go, what is the road like, where to stop, what to watch out for…' },
  'road-safety': { title: 'e.g. Why you should never overtake on a blind bend', body: 'Share a tip, a rule people forget, or a close call and what you learned.' },
  'car-talk': { title: 'e.g. Nexon EV or XUV400 for a Pune–Mumbai commute?', body: 'Mention your car, city, budget and how you drive — it helps people give better answers.' },
  music: { title: 'e.g. My go-to night drive playlist', body: 'Why these songs? Which road do they go with?' },
  trips: { title: 'e.g. Coorg drive on 14 Dec — looking for 2 cars to join', body: 'Dates, route, starting point, and who you are looking for. Keep exact addresses and phone numbers for private chats.' },
  media: { title: 'e.g. Golden hour on the Konkan coast', body: 'Where was this? What car? (optional)' },
};

export default function Submit() {
  const { user } = useAuth();
  const meta = useMeta();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ topic: params.get('topic') || '', title: '', body: '', link: '' });
  const [drive, setDrive] = useState({ from: '', to: '', distanceKm: '', region: '', bestSeason: '', roadScore: '' });
  const [image, setImage] = useState({ url: '', uploading: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const setD = (k) => (e) => setDrive((d) => ({ ...d, [k]: e.target.value }));

  if (!user) {
    return (
      <section className="container page narrow">
        <h1>Create a post</h1>
        <LoginPrompt action="create a post" />
      </section>
    );
  }

  const hint = HINTS[form.topic] || { title: 'Give your post a clear title', body: 'Add some details (optional)' };

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setImage({ url: '', uploading: true });
    try {
      const data = await resizeImage(file);
      const d = await api('/uploads', { method: 'POST', body: { data } });
      setImage({ url: d.url, uploading: false });
    } catch (err) {
      setError(err.message);
      setImage({ url: '', uploading: false });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.topic) { setError('Pick a topic for your post'); return; }
    setBusy(true); setError('');
    try {
      const body = { ...form, image: image.url, drive: form.topic === 'drives' ? drive : null };
      const d = await api('/posts', { method: 'POST', body });
      navigate(`/p/${d.post.id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <section className="container page narrow">
      <Link to="/" className="back-link">← Back to feed</Link>
      <h1>Create a post</h1>

      <form className="form card" onSubmit={submit}>
        <Field label="1. Pick a topic">
          <div className="topic-picker">
            {meta?.topics.map((t) => (
              <label key={t.id} className={`topic-option topic-${t.id} ${form.topic === t.id ? 'active' : ''}`}>
                <input type="radio" name="topic" value={t.id} checked={form.topic === t.id} onChange={set('topic')} />
                <b>{t.name}</b>
                <span>{t.desc}</span>
              </label>
            ))}
          </div>
        </Field>

        <Field label="2. Title">
          <input value={form.title} onChange={set('title')} required minLength={5} maxLength={150} placeholder={hint.title} />
        </Field>

        <Field label="3. Details" hint="Optional. Leave a blank line between paragraphs.">
          <textarea rows={7} value={form.body} onChange={set('body')} maxLength={10000} placeholder={hint.body} />
        </Field>

        {form.topic === 'drives' && (
          <fieldset className="drive-fields">
            <legend>Route details <span className="muted">(optional — shown as a quick summary)</span></legend>
            <div className="row">
              <Field label="From"><input value={drive.from} onChange={setD('from')} maxLength={60} placeholder="Starting point" /></Field>
              <Field label="To"><input value={drive.to} onChange={setD('to')} maxLength={60} placeholder="Destination" /></Field>
            </div>
            <div className="row three">
              <Field label="Distance (km)"><input type="number" min="1" max="5000" value={drive.distanceKm} onChange={setD('distanceKm')} /></Field>
              <Field label="Region">
                <select value={drive.region} onChange={setD('region')}>
                  <option value="">—</option>
                  {meta?.regions.map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Road score">
                <select value={drive.roadScore} onChange={setD('roadScore')}>
                  <option value="">—</option>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                </select>
              </Field>
            </div>
            <Field label="Best season"><input value={drive.bestSeason} onChange={setD('bestSeason')} maxLength={40} placeholder="e.g. Oct – Mar" /></Field>
          </fieldset>
        )}

        <div className="row">
          <Field label="Photo (optional)" hint="Location data is removed automatically.">
            {image.url ? (
              <div className="image-preview">
                <img src={image.url} alt="Your upload" />
                <button type="button" className="btn ghost sm" onClick={() => setImage({ url: '', uploading: false })}>Remove</button>
              </div>
            ) : (
              <button type="button" className="upload-btn" onClick={() => fileRef.current?.click()} disabled={image.uploading}>
                {image.uploading ? 'Uploading…' : '📷 Add a photo'}
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={pickImage} />
          </Field>
          <Field label="Link (optional)" hint="YouTube videos and Spotify playlists play inside the post.">
            <input type="url" value={form.link} onChange={set('link')} placeholder="https://youtube.com/… or https://open.spotify.com/…" />
          </Field>
        </div>

        {error && <p className="field-error">{error}</p>}
        <div className="form-actions">
          <Link to="/" className="btn ghost">Cancel</Link>
          <button className="btn" disabled={busy || image.uploading}>{busy ? 'Posting…' : 'Post'}</button>
        </div>
      </form>
    </section>
  );
}
