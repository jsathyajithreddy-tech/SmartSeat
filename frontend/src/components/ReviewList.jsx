import { Star } from "lucide-react";

export default function ReviewList({ reviews = [] }) {
  if (!reviews.length) {
    return <div className="rounded-[28px] bg-white/80 p-6 text-sm text-slate-500 shadow-card">No reviews yet.</div>;
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <article key={review._id} className="rounded-[28px] bg-white/90 p-5 shadow-card">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-slate-900">{review.user?.name || "Anonymous"}</p>
            <p className="flex items-center gap-1 text-amber-500">
              <Star className="h-4 w-4 fill-current" />
              {review.rating}
            </p>
          </div>
          <p className="mt-3 text-sm text-slate-600">{review.comment}</p>
        </article>
      ))}
    </div>
  );
}
