import { useState } from 'react';
import { api, useMeta } from '../api.js';
import { useAuth } from '../auth.jsx';

/** Small "Report" link that expands into a reason picker. */
export default function ReportButton({ type, id, label = 'Report' }) {
  const { user } = useAuth();
  const meta = useMeta();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [state, setState] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');

  if (!user) return null;
  if (state === 'done') return <span className="action muted">✓ Reported — thank you</span>;
  if (!open) return <button type="button" className="action subtle" onClick={() => setOpen(true)}>⚑ {label}</button>;

  return (
    <form
      className="report-box"
      onSubmit={async (e) => {
        e.preventDefault();
        setState('sending'); setError('');
        try { await api('/reports', { method: 'POST', body: { type, id, reason, details } }); setState('done'); } catch (err) { setError(err.message); setState('idle'); }
      }}
    >
      <b>What’s wrong?</b>
      <div className="report-reasons">
        {meta?.reportReasons.map((r) => (
          <label key={r} className={reason === r ? 'active' : ''}>
            <input type="radio" name={`reason-${id}`} value={r} checked={reason === r} onChange={() => setReason(r)} required />
            {r}
          </label>
        ))}
      </div>
      <input value={details} onChange={(e) => setDetails(e.target.value)} maxLength={500} placeholder="Anything else we should know? (optional)" />
      {error && <p className="field-error">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn ghost sm" onClick={() => setOpen(false)}>Cancel</button>
        <button className="btn sm" disabled={!reason || state === 'sending'}>Send report</button>
      </div>
    </form>
  );
}
