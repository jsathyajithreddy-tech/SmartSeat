import { useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, RadioTower } from "lucide-react";
import { Link } from "react-router-dom";
import LibraryImage from "./LibraryImage.jsx";

const marketingLines = [
  "Zero booking fee",
  "Live seat sync",
  "Exam-week ready spaces",
  "Top study spaces near Hyderabad",
  "Featured college libraries",
];

export default function HomeBannerCarousel({ libraries }) {
  const slides = useMemo(
    () =>
      libraries.slice(0, 5).map((library, index) => ({
        library,
        eyebrow: marketingLines[index % marketingLines.length],
        headline: library.type === "college" ? "Featured college study space" : "Top library near you",
        body:
          library.type === "college"
            ? "Browse verified campus libraries with live availability and premium seat booking."
            : "Find high-quality study spaces with real-time seat counts and instant booking access.",
      })),
    [libraries]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on("select", onSelect);
    return () => emblaApi.off("select", onSelect);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || slides.length <= 1) return;
    const timer = setInterval(() => emblaApi.scrollNext(), 4000);
    return () => clearInterval(timer);
  }, [emblaApi, slides.length]);

  if (!slides.length) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-[28px]" ref={emblaRef}>
        <div className="flex">
          {slides.map(({ library, eyebrow, headline, body }, index) => (
            <div key={library._id} className="min-w-0 flex-[0_0_100%]">
              <LibraryImage
                library={library}
                imageSeed={index}
                alt={library.name}
                className="h-[260px] rounded-[28px] border border-slate-200 shadow-[0_22px_48px_rgba(15,23,42,0.08)] md:h-[360px]"
                imageClassName="h-full w-full object-cover"
                overlayClassName="bg-gradient-to-r from-slate-950/80 via-slate-900/35 to-transparent"
                priority={index === 0}
              >
                <div className="flex h-full items-end p-6 md:p-10">
                  <div className="max-w-xl text-white">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-white backdrop-blur-md">
                      <RadioTower className="h-3.5 w-3.5" />
                      {eyebrow}
                    </span>
                    <h2 className="mt-4 font-display text-3xl font-semibold leading-tight md:text-5xl">{headline}</h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-white/85 md:text-base">{body}</p>
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <span className="inline-flex rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white">
                        {library.name}
                      </span>
                      <Link
                        to={`/libraries/${library._id}`}
                        className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-[0_10px_24px_rgba(255,255,255,0.16)] transition hover:-translate-y-0.5"
                      >
                        Book Seats
                      </Link>
                    </div>
                  </div>
                </div>
              </LibraryImage>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.library._id}
              type="button"
              onClick={() => emblaApi?.scrollTo(index)}
              className={`h-2.5 rounded-full transition-all ${selectedIndex === index ? "w-8 bg-rose-600" : "w-2.5 bg-slate-300"}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.05)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-[0_8px_18px_rgba(15,23,42,0.05)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
