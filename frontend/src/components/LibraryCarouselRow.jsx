import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import LibraryPosterCard from "./LibraryPosterCard.jsx";

export default function LibraryCarouselRow({
  title,
  subtitle,
  libraries,
  onFavorite,
  favorites,
  rowKey,
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    dragFree: true,
    containScroll: "trimSnaps",
  });

  if (!libraries.length) {
    return null;
  }

  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slate-900">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.05)] transition hover:border-rose-200 hover:text-rose-600"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.05)] transition hover:border-rose-200 hover:text-rose-600"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollTo(0)}
            className="text-sm font-semibold text-rose-600 transition hover:text-rose-500"
          >
            See All
          </button>
        </div>
      </div>

      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4">
          {libraries.map((library, index) => (
            <LibraryPosterCard
              key={`${rowKey}-${library._id}`}
              library={library}
              imageSeed={index}
              onFavorite={onFavorite}
              isFavorite={favorites.has(library._id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
