import React, { useEffect, useState } from 'react';
import { ReviewBadge } from '../ui.jsx';

/* Review dialog opened from Saved, My tools and My orders. Keeps the buyer in
   context instead of sending them to the bottom of a long product page. */
export function ReviewDialog({ product, myReview, reviews = [], onSubmit, onClose }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setRating(5);
    setText('');
    setError('');
  }, [product?.id]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!product) return null;

  const approved = reviews.filter((r) => r.productId === product.id && r.status === 'approved');
  const average = approved.length
    ? (approved.reduce((sum, r) => sum + r.rating, 0) / approved.length).toFixed(1)
    : product.rating;
  const count = approved.length || product.reviews;

  function submit(e) {
    e.preventDefault();
    if (!text.trim()) {
      setError('Write a short review before submitting.');
      return;
    }
    if (onSubmit(product.id, rating, text)) onClose();
  }

  return (
    <div className="review-overlay" onClick={onClose}>
      <div className="review-dialog" role="dialog" aria-modal="true" aria-label={'Review ' + product.name} onClick={(e) => e.stopPropagation()}>
        <div className="review-dialog-head">
          <div className="review-dialog-tool">
            <span className="review-dialog-emoji">{product.emoji}</span>
            <div>
              <span className="kicker">Reader review</span>
              <h3>{product.name}</h3>
              <small>{product.cat}{product.sub ? ' · ' + product.sub : ''} · by {product.seller}</small>
            </div>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close review dialog">×</button>
        </div>

        <div className="review-dialog-score">
          <span className="stars stars-lg">{'★'.repeat(Math.round(average))}{'☆'.repeat(5 - Math.round(average))}</span>
          <strong>{average} / 5</strong>
          <small>{count} {count === 1 ? 'review' : 'reviews'} · approved reviews are public</small>
        </div>

        {myReview ? (
          <div className="review-dialog-mine">
            <div className="review-panel-head">
              <strong>Your review</strong>
              <ReviewBadge status={myReview.status} />
            </div>
            <div className="stars">{'★'.repeat(myReview.rating)}{'☆'.repeat(5 - myReview.rating)}</div>
            <p>“{myReview.text}”</p>
            <small className="muted">
              Submitted {myReview.date}{myReview.status === 'pending' ? ' · waiting for owner approval' : ''}
            </small>
            <button className="btn-ghost btn-small" onClick={onClose}>Close</button>
          </div>
        ) : (
          <form className="review-dialog-form" onSubmit={submit}>
            <fieldset className="star-picker">
              <legend>Your rating</legend>
              <div className="star-picker-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={n <= rating ? 'on' : ''}
                    aria-label={n + (n === 1 ? ' star' : ' stars')}
                    aria-pressed={n === rating}
                    onClick={() => setRating(n)}
                  >★</button>
                ))}
                <span>{rating} of 5</span>
              </div>
            </fieldset>
            <label className="review-dialog-text">
              Your review
              <textarea
                value={text}
                onChange={(e) => { setText(e.target.value); setError(''); }}
                maxLength={600}
                rows={4}
                placeholder="What worked well? What should another buyer know?"
              />
            </label>
            {error && <p className="form-error">{error}</p>}
            <div className="review-dialog-actions">
              <button type="submit" className="btn-primary">Submit for approval</button>
              <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
              <small className="muted">{600 - text.length} characters left</small>
            </div>
          </form>
        )}

        <div className="review-dialog-public">
          <div className="review-dialog-public-head">
            <strong>What other buyers said</strong>
            <small>{approved.length ? approved.length + ' approved' : 'No approved reviews yet'}</small>
          </div>
          {approved.length ? approved.slice(0, 3).map((r) => (
            <div className="review-dialog-item" key={r.id}>
              <div className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
              <p>“{r.text}”</p>
              <small>{r.author} · Verified buyer · {r.date}</small>
            </div>
          )) : <p className="muted">This tool has not been reviewed yet. Yours could be the first.</p>}
        </div>
      </div>
    </div>
  );
}

export default ReviewDialog;
