import { useState, type FormEvent } from 'react';
import { Star, X } from 'lucide-react';
import { FLEET_CARS, PICKUP_HUBS } from '../data/fleetData';
import type { Review } from '../types/booking';

interface ReviewsSectionProps {
  reviews: Review[];
  onAddReview: (review: Review) => void;
}

export function ReviewsSection({ reviews, onAddReview }: ReviewsSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [hub, setHub] = useState(PICKUP_HUBS[0].shortLabel);
  const [carName, setCarName] = useState(FLEET_CARS[0].name);
  const [comment, setComment] = useState('');

  const displayed = showAll ? reviews : reviews.slice(0, 2);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      rating,
      hub,
      carName,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    onAddReview(newReview);
    setAuthor('');
    setRating(5);
    setComment('');
    setModalOpen(false);
    setShowAll(true);
  };

  return (
    <section id="reviews" className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 scroll-mt-20">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-headline font-bold text-[22px] leading-[28px] md:text-[28px] md:leading-[34px] text-light-on-surface">
            Mumbai Driver Reviews
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-light-on-surface-variant tabular-nums">
              {(2136 + reviews.length).toLocaleString('en-IN')}+ reviews
            </span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="text-xs font-semibold text-light-primary hover:underline whitespace-nowrap cursor-pointer"
            >
              Write a review
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-5">
          {displayed.map((review) => (
            <article
              key={review.id}
              className="bg-light-surface border border-light-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-title font-semibold text-base text-light-on-surface">
                  {review.author}
                </span>
                <div className="flex items-center gap-1 text-rating shrink-0">
                  <Star className="w-4 h-4 fill-rating" aria-hidden="true" />
                  <span className="text-xs font-semibold text-light-on-surface tabular-nums">
                    {review.rating.toFixed(1)}
                  </span>
                </div>
              </div>
              <p className="text-sm text-light-on-surface-variant leading-relaxed text-pretty">
                {review.comment}
              </p>
              <span className="mt-auto pt-1 text-xs font-semibold text-light-on-surface-variant">
                {review.hub} · {review.carName}
              </span>
            </article>
          ))}
        </div>

        {reviews.length > 2 && (
          <div>
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="text-xs font-semibold text-light-on-surface hover:text-light-primary underline underline-offset-4 cursor-pointer"
            >
              {showAll ? 'Show fewer reviews' : `Read all ${reviews.length} featured reviews`}
            </button>
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-modal-fade"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Write a customer review"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-light-surface rounded-t-xl sm:rounded-lg border border-light-outline-variant shadow-xl p-5 flex flex-col gap-4 animate-sheet-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline font-bold text-lg text-light-on-surface">
                Share Your Drive Experience
              </h3>
              <button
                type="button"
                aria-label="Close review modal"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-light-on-surface">Rating</span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} stars`}
                      onClick={() => setRating(star)}
                      className="w-10 h-10 rounded-md border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container-low cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${star <= rating ? 'text-rating fill-rating' : 'text-light-outline'}`}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Your name</span>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Kabir Sharma"
                  className="min-h-[42px] bg-light-surface border border-light-outline-variant rounded-sm px-3 text-sm focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface">Car rented</span>
                  <select
                    value={carName}
                    onChange={(e) => setCarName(e.target.value)}
                    className="min-h-[42px] bg-light-surface border border-light-outline-variant rounded-sm px-2.5 text-xs focus:border-light-primary focus:outline-none"
                  >
                    {FLEET_CARS.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface">Pickup hub</span>
                  <select
                    value={hub}
                    onChange={(e) => setHub(e.target.value)}
                    className="min-h-[42px] bg-light-surface border border-light-outline-variant rounded-sm px-2.5 text-xs focus:border-light-primary focus:outline-none"
                  >
                    {PICKUP_HUBS.map((h) => (
                      <option key={h.id} value={h.shortLabel}>
                        {h.shortLabel}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-light-on-surface">Your review</span>
                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="How was the car condition, handover, and deposit refund?"
                  className="bg-light-surface border border-light-outline-variant rounded-sm p-3 text-sm resize-none focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <button
                type="submit"
                className="min-h-[44px] bg-light-primary text-light-on-primary rounded-md text-sm font-semibold hover:bg-light-on-primary-container transition-colors cursor-pointer"
              >
                Post Review
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
