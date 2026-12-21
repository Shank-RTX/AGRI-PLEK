import React, { useEffect, useState } from 'react';

/* A small, reusable report form for tools and public reviews. Reports are
   stored locally and surfaced in the owner console; nothing is sent over a
   network. */
export default function ReportDialog({ kind = 'tool', title, targetName, reasons = [], onSubmit, onClose }) {
  const [reason, setReason] = useState(reasons[0] || 'Other');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setReason(reasons[0] || 'Other');
    setDetails('');
    setError('');
  }, [kind, targetName]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function submit(e) {
    e.preventDefault();
    if (details.trim().length < 6) {
      setError('Add a short note so the moderator can check the problem.');
      return;
    }
    const accepted = onSubmit({ reason, details: details.trim() });
    if (accepted) onClose();
  }

  return (
    <div className="review-overlay report-overlay" onClick={onClose}>
      <div className="review-dialog report-dialog" role="dialog" aria-modal="true" aria-label={title || 'Report'} onClick={(e) => e.stopPropagation()}>
        <div className="review-dialog-head">
          <div>
            <span className="kicker">{kind === 'review' ? 'Review moderation' : 'Tool report'}</span>
            <h3>{title || 'Report an issue'}</h3>
            <small>{targetName}</small>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close report dialog">×</button>
        </div>
        <div className="review-dialog-score">
          <strong>Help keep the directory honest</strong>
          <small>Reports go to the owner console. You can report broken links, misleading claims or an unsafe recommendation.</small>
        </div>
        <form className="review-dialog-form" onSubmit={submit}>
          <label className="review-dialog-text">
            What is wrong?
            <select value={reason} onChange={(e) => { setReason(e.target.value); setError(''); }}>
              {reasons.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="review-dialog-text">
            Details
            <textarea
              value={details}
              onChange={(e) => { setDetails(e.target.value); setError(''); }}
              maxLength={500}
              rows={4}
              placeholder="Tell the moderator what you saw so the issue can be checked."
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <div className="review-dialog-actions">
            <button type="submit" className="btn-primary">Send report</button>
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <small className="muted">{500 - details.length} characters left</small>
          </div>
        </form>
      </div>
    </div>
  );
}
