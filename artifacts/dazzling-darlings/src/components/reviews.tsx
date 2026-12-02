import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { useSubmitReview, type ApprovedReview, type Product } from '@workspace/api-client-react';

function Stars({ rating }: { rating: number }) {
  return <span className="review-stars" aria-label={`${rating} out of 5 stars`}>{'★'.repeat(rating)}<span className="text-[#d8cfc4]">{'★'.repeat(5 - rating)}</span></span>;
}

function ReviewForm({ products, onClose }: { products: Product[]; onClose: () => void }) {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [rating, setRating] = useState(5);
  const [productHandle, setProductHandle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const submission = useSubmitReview();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!name.trim()) return setError('Please enter your name.');
    if (!city.trim()) return setError('Please enter your city.');
    if (!productHandle) return setError('Please choose the piece you are reviewing.');
    if (reviewText.trim().length < 20) return setError('Please write at least 20 characters about your experience.');
    if (!consent) return setError('Please confirm the publication consent before submitting.');
    submission.mutate({
      data: { name: name.trim(), city: city.trim(), rating, productHandle, reviewText: reviewText.trim(), consent: true },
    }, {
      onError: () => setError('Your review could not be submitted just now. Please try again.'),
    });
  };

  const onStarKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      const next = Math.min(5, rating + 1);
      setRating(next);
      event.currentTarget.parentElement?.querySelectorAll('button')[next - 1]?.focus();
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = Math.max(1, rating - 1);
      setRating(next);
      event.currentTarget.parentElement?.querySelectorAll('button')[next - 1]?.focus();
    }
  };

  if (submission.isSuccess) {
    return (
      <div className="review-form-panel p-6 md:p-8" role="status" data-testid="status-review-pending">
        <p className="eyebrow text-[#6B1A33]">Thank you for taking the time</p>
        <h3 className="mt-3 text-3xl">Your words are with us.</h3>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Your review is pending approval. If approved, it will appear here. We do not publish reviews before they are reviewed.</p>
        <button type="button" className="review-cta mt-6" onClick={onClose}>Close</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="home-review-form review-form-panel p-6 md:p-8" noValidate>
      <p className="eyebrow text-[#6B1A33]">A note from you</p>
      <h3 className="mt-3 text-3xl">Leave a review</h3>
      <button type="button" className="absolute right-5 top-5 text-xs uppercase tracking-[.14em] text-[#6B1A33] underline underline-offset-4" onClick={onClose}>Close</button>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Reviews are checked before publication. Please share your own experience, in your own words.</p>
      <div className="mt-6 grid gap-x-5 gap-y-4 sm:grid-cols-2">
        <label className="text-xs font-medium" htmlFor="review-name">Name
          <input id="review-name" className="review-field mt-2" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="name" data-testid="input-review-name" />
        </label>
        <label className="text-xs font-medium" htmlFor="review-city">City
          <input id="review-city" className="review-field mt-2" value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} required autoComplete="address-level2" data-testid="input-review-city" />
        </label>
        <label className="text-xs font-medium sm:col-span-2" htmlFor="review-product">Piece reviewed
          <select id="review-product" className="review-field mt-2" value={productHandle} onChange={(e) => setProductHandle(e.target.value)} required data-testid="select-review-product">
            <option value="">Choose a piece</option>
            {products.map((product) => <option key={product.handle} value={product.handle}>{product.name}</option>)}
          </select>
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="text-xs font-medium">Your rating</legend>
          <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label="Rating from one to five stars">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                type="button"
                key={value}
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                tabIndex={rating === value ? 0 : -1}
                onClick={() => setRating(value)}
                onKeyDown={onStarKeyDown}
                className={`review-star-button grid h-10 w-10 place-items-center text-2xl ${value <= rating ? '' : 'text-[#d8cfc4]'}`}
                data-testid={`button-review-rating-${value}`}
              >★</button>
            ))}
          </div>
        </fieldset>
        <label className="text-xs font-medium sm:col-span-2" htmlFor="review-text">Your review
          <textarea id="review-text" className="review-field mt-2 min-h-32 resize-y" value={reviewText} onChange={(e) => setReviewText(e.target.value)} minLength={20} maxLength={1500} required aria-describedby="review-text-hint" data-testid="input-review-text" />
          <span id="review-text-hint" className="mt-1 block text-[11px] font-normal text-muted-foreground">At least 20 characters. The title is created from your review text.</span>
        </label>
      </div>
      <label className="mt-5 flex items-start gap-3 text-xs leading-relaxed">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#6B1A33]" data-testid="checkbox-review-consent" />
        <span>I consent to Dazzling Darlings publishing my review and first name after it has been approved. I understand it will not appear publicly before approval.</span>
      </label>
      {error && <p className="mt-4 text-sm text-[#8c203f]" role="alert" data-testid="status-review-error">{error}</p>}
      <button type="submit" disabled={submission.isPending} className="review-cta mt-6 w-full sm:w-auto" data-testid="button-review-submit">
        {submission.isPending ? 'Sending for review' : 'Submit for approval'}
      </button>
    </form>
  );
}

export function ReviewsSection({ reviews, products, isLoading, isError, onRetry }: {
  reviews: ApprovedReview[] | undefined;
  products: Product[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const [formOpen, setFormOpen] = useState(false);
  const actualReviews = reviews ?? [];
  const average = actualReviews.length
    ? (actualReviews.reduce((sum, review) => sum + review.rating, 0) / actualReviews.length).toFixed(1)
    : '';
  return (
    <section className="home-reviews-section" aria-labelledby="reviews-title">
      <div className="home-reviews-inner">
        <div className="reviews-heading mb-9 flex flex-col justify-between gap-5 border-b pb-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow text-muted-foreground">A little word from our community</p>
            <h2 id="reviews-title" className="mt-3 text-5xl leading-none md:text-7xl">REVIEWS</h2>
          </div>
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {actualReviews.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1" data-testid="text-review-aggregate">
                <span className="font-serif text-3xl font-semibold text-[#6B1A33]">{average}</span>
                <span className="text-sm text-muted-foreground">out of 5</span>
                <span className="review-stars text-xl" aria-label={`${average} out of 5 average rating`}>★★★★★</span>
                <span className="eyebrow text-[#6B1A33]">{actualReviews.length} {actualReviews.length === 1 ? 'review' : 'reviews'}</span>
              </div>
            )}
            <button
              type="button"
              className="review-cta"
              aria-expanded={formOpen}
              aria-controls="home-review-form"
              onClick={() => setFormOpen((open) => !open)}
              data-testid="button-write-review"
            >
              {formOpen ? 'Close form' : 'Write a review'}
            </button>
          </div>
        </div>
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-3" aria-label="Loading reviews">
            {[0, 1, 2].map((i) => <div key={i} className="skeleton h-48" />)}
          </div>
        ) : isError ? (
          <div className="border border-[rgba(107,26,51,.2)] px-6 py-10 text-center" role="alert" data-testid="status-reviews-error">
            <p className="font-display text-2xl">Reviews are taking a moment to load.</p>
            <button type="button" className="review-cta mt-5" onClick={onRetry} data-testid="button-reviews-retry">Try again</button>
          </div>
        ) : actualReviews.length > 0 ? (
          <div className="review-carousel" role="region" aria-label="Customer reviews">
            {actualReviews.map((review) => (
              <article key={review.id} className="review-card review-carousel-card p-6 md:p-7" data-testid={`card-review-${review.id}`}>
                <div className="flex items-center justify-between gap-3">
                  <Stars rating={review.rating} />
                  {review.verifiedBuyer && <span className="border border-[rgba(107,26,51,.25)] px-2 py-1 text-[9px] uppercase tracking-[.12em] text-[#6B1A33]">Verified buyer</span>}
                </div>
                <h3 className="mt-5 font-serif text-2xl text-[#6B1A33]">{review.title}</h3>
                <p className="mt-3 text-sm leading-relaxed">{review.reviewText}</p>
                <p className="mt-6 border-t border-[rgba(107,26,51,.14)] pt-4 text-[11px] uppercase tracking-[.13em] text-muted-foreground">
                  {review.name} <span className="mx-1">·</span> {review.city} <span className="mx-1">·</span> {review.productName}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="review-carousel" role="region" aria-label="Review preview cards" data-testid="reviews-preview-only">
            {[1, 2, 3].map((item) => (
              <article key={item} className="review-card review-carousel-card flex min-h-48 flex-col justify-between p-6 md:p-7">
                <span className="eyebrow text-[#6B1A33]">SAMPLE REVIEW · PREVIEW ONLY</span>
                <p className="mt-8 text-sm leading-relaxed text-muted-foreground">This space is reserved for a customer review after it has been submitted and approved.</p>
              </article>
            ))}
          </div>
        )}
        {formOpen && <div id="home-review-form" className="relative mt-8"><ReviewForm products={products} onClose={() => setFormOpen(false)} /></div>}
      </div>
    </section>
  );
}
