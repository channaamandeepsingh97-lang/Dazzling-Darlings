import { useState } from 'react';
import { Link } from 'wouter';
import { useQueryClient } from '@tanstack/react-query';
import {
  getGetApprovedReviewsQueryKey,
  getGetPendingReviewsQueryKey,
  useGetPendingReviews,
  useModerateReview,
  type AdminReview,
  type ReviewModerationInput,
} from '@workspace/api-client-react';

function errorStatus(error: unknown) {
  return typeof error === 'object' && error !== null && 'status' in error
    ? Number((error as { status?: unknown }).status)
    : undefined;
}

function AccessMessage({ status, retry }: { status?: number; retry: () => void }) {
  if (status === 401) {
    return (
      <div className="border border-[#6B1A33]/20 bg-[#fbf8f2] p-7" role="alert" data-testid="status-admin-unauthenticated">
        <p className="eyebrow text-[#6B1A33]">Owner sign-in required</p>
        <h2 className="mt-3 font-serif text-3xl text-[#6B1A33]">Sign in to continue.</h2>
        <p className="mt-3 text-sm leading-relaxed">The review queue requires an active Clerk session. Sign in with the owner account, then return to this page.</p>
        <Link href="/sign-in" className="review-cta mt-6">Sign in</Link>
      </div>
    );
  }
  if (status === 403) {
    return (
      <div className="border border-[#6B1A33]/20 bg-[#fbf8f2] p-7" role="alert" data-testid="status-admin-forbidden">
        <p className="eyebrow text-[#6B1A33]">Access not available</p>
        <h2 className="mt-3 font-serif text-3xl text-[#6B1A33]">This account is not on the owner review list.</h2>
        <p className="mt-3 text-sm leading-relaxed">The server verifies the signed-in account and its verified email before showing or changing reviews. Contact the site owner if you believe this is unexpected.</p>
      </div>
    );
  }
  if (status === 503) {
    return (
      <div className="border border-[#6B1A33]/20 bg-[#fbf8f2] p-7" role="alert" data-testid="status-admin-unavailable">
        <p className="eyebrow text-[#6B1A33]">Review service unavailable</p>
        <h2 className="mt-3 font-serif text-3xl text-[#6B1A33]">The queue is temporarily offline.</h2>
        <p className="mt-3 text-sm leading-relaxed">Owner access has not been configured yet. Set the server-side REVIEW_ADMIN_EMAILS allowlist before moderating. No moderation action has been taken.</p>
        <button type="button" className="review-cta mt-6" onClick={retry}>Try again</button>
      </div>
    );
  }
  return (
    <div className="border border-[#6B1A33]/20 bg-[#fbf8f2] p-7" role="alert" data-testid="status-admin-error">
      <p className="eyebrow text-[#6B1A33]">Could not load the queue</p>
      <p className="mt-3 text-sm leading-relaxed">Please try again. If the problem continues, the service may be temporarily unavailable.</p>
      <button type="button" className="review-cta mt-6" onClick={retry}>Try again</button>
    </div>
  );
}

function PendingReviewCard({ review }: { review: AdminReview }) {
  const [orderReference, setOrderReference] = useState('');
  const [message, setMessage] = useState('');
  const queryClient = useQueryClient();
  const moderation = useModerateReview({
    mutation: {
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: getGetPendingReviewsQueryKey() }),
          queryClient.invalidateQueries({ queryKey: getGetApprovedReviewsQueryKey() }),
        ]);
      },
      onError: (error) => {
        const status = errorStatus(error);
        if (status === 401) setMessage('Your owner session is no longer active. Sign in again before retrying.');
        else if (status === 403) setMessage('This account is not authorized to moderate reviews.');
        else if (status === 503) setMessage('The review service is temporarily unavailable. No change was made.');
        else setMessage('This review could not be updated. Please try again.');
      },
    },
  });
  const act = (status: ReviewModerationInput['status']) => {
    setMessage('');
    moderation.mutate({
      id: review.id,
      data: {
        status,
        verifiedOrderReference: status === 'approved' ? orderReference.trim() || null : null,
      },
    });
  };

  return (
    <article className="admin-review-card p-5 md:p-7" data-testid={`card-pending-review-${review.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-[#6B1A33]">Pending review · {review.rating} / 5</p>
          <h2 className="mt-3 font-serif text-3xl text-[#6B1A33]">{review.title}</h2>
          <p className="mt-2 text-sm leading-relaxed">{review.reviewText}</p>
          <p className="mt-4 text-[11px] uppercase tracking-[.12em] text-muted-foreground">
            {review.name} · {review.city} · {review.productName}
          </p>
        </div>
        <span className="shrink-0 border border-[#6B1A33]/20 px-3 py-1 text-[10px] uppercase tracking-[.15em]">#{review.id}</span>
      </div>
      <div className="mt-6 border-t border-[#6B1A33]/15 pt-5">
        <label className="block max-w-xl text-xs font-medium" htmlFor={`order-reference-${review.id}`}>
          Optional order reference
          <input
            id={`order-reference-${review.id}`}
            value={orderReference}
            onChange={(event) => setOrderReference(event.target.value)}
            maxLength={120}
            className="review-field mt-2"
            placeholder="Enter only a real, matched order reference"
            autoComplete="off"
            data-testid={`input-order-reference-${review.id}`}
          />
        </label>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          This site does not look up orders automatically. Match the reference in your order system first; saving it here marks the approved review as a verified buyer.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" className="review-cta" disabled={moderation.isPending} onClick={() => act('approved')} data-testid={`button-approve-review-${review.id}`}>
            {moderation.isPending ? 'Saving' : 'Approve'}
          </button>
          <button type="button" className="btn-line" disabled={moderation.isPending} onClick={() => act('rejected')} data-testid={`button-reject-review-${review.id}`}>
            Reject
          </button>
        </div>
        {message && <p className="mt-3 text-sm text-[#8c203f]" role="alert" data-testid={`status-moderation-error-${review.id}`}>{message}</p>}
      </div>
    </article>
  );
}

export default function AdminReviewsPage() {
  const pending = useGetPendingReviews();
  const retry = () => { void pending.refetch(); };
  return (
    <main className="reviews-admin px-5 py-10 md:px-10 md:py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="eyebrow text-[#6B1A33]">Dazzling Darlings</Link>
        <header className="mt-10 border-b border-[#6B1A33]/20 pb-7">
          <p className="eyebrow text-muted-foreground">Owner space</p>
          <h1 className="mt-3 text-5xl md:text-7xl">Review queue</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">Only approved reviews appear in the public storefront. Review submissions carefully before approving or rejecting them.</p>
        </header>
        <section className="mt-8 space-y-4" aria-label="Pending customer reviews">
          {pending.isLoading ? (
            <div className="space-y-4" aria-label="Loading pending reviews">
              {[0, 1].map((item) => <div key={item} className="skeleton h-56" />)}
            </div>
          ) : pending.isError ? (
            <AccessMessage status={errorStatus(pending.error)} retry={retry} />
          ) : pending.data?.length ? (
            pending.data.map((review) => <PendingReviewCard key={review.id} review={review} />)
          ) : (
            <div className="border border-[#6B1A33]/20 bg-[#fbf8f2] px-6 py-16 text-center" data-testid="status-admin-empty">
              <p className="eyebrow text-[#6B1A33]">All caught up</p>
              <h2 className="mt-3 font-serif text-3xl text-[#6B1A33]">No reviews are waiting.</h2>
              <p className="mt-3 text-sm text-muted-foreground">New submissions will appear here after they are received.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
