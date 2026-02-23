"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Home } from "lucide-react";

interface ImageCarouselProps {
  images: string[];
  alt: string;
  /** Controls the outer wrapper size/aspect ratio (e.g. "aspect-4/3", "aspect-[16/9]", "h-20") */
  className?: string;
  /** Passed to next/image for responsive sizing hints */
  sizes?: string;
  /** Smaller arrows + non-interactive dots; suitable for table cells */
  compact?: boolean;
  /** Arrows are hidden until the parent is hovered (requires parent to have "group" class) */
  showArrowsOnHover?: boolean;
}

export default function ImageCarousel({
  images,
  alt,
  className = "",
  sizes,
  compact = false,
  showArrowsOnHover = false,
}: ImageCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      emblaApi?.scrollPrev();
    },
    [emblaApi],
  );

  const scrollNext = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      emblaApi?.scrollNext();
    },
    [emblaApi],
  );

  const scrollTo = useCallback(
    (e: React.MouseEvent, index: number) => {
      e.preventDefault();
      e.stopPropagation();
      emblaApi?.scrollTo(index);
    },
    [emblaApi],
  );

  const arrowVisibility = showArrowsOnHover
    ? "opacity-0 group-hover:opacity-100 transition-opacity"
    : "";

  const arrowSize = compact ? "p-0.5" : "p-1.5";
  const iconSize = compact ? "w-3 h-3" : "w-4 h-4";
  const dotSize = compact ? "w-1 h-1" : "w-1.5 h-1.5";

  if (images.length === 0) {
    return (
      <div
        className={`relative overflow-hidden bg-muted flex flex-col items-center justify-center text-tx-4 ${className}`}
      >
        <Home className={compact ? "w-8 h-8" : "w-16 h-16"} strokeWidth={1} />
        <span className={compact ? "text-[10px] mt-1" : "text-sm mt-2"}>
          Sin fotos
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="overflow-hidden h-full" ref={emblaRef}>
        <div className="flex h-full">
          {images.map((src, i) => (
            <div key={i} className="flex-none w-full h-full relative">
              <Image
                src={src}
                alt={`${alt} — foto ${i + 1}`}
                fill
                loading={i === 0 ? "eager" : "lazy"}
                className="object-cover"
                sizes={sizes}
              />
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <>
          <button
            onClick={scrollPrev}
            className={`absolute left-1 top-1/2 -translate-y-1/2 bg-surface/90 hover:bg-surface rounded-full shadow z-10 text-tx-2 ${arrowSize} ${arrowVisibility}`}
            aria-label="Foto anterior"
          >
            <ChevronLeft className={iconSize} />
          </button>
          <button
            onClick={scrollNext}
            className={`absolute right-1 top-1/2 -translate-y-1/2 bg-surface/90 hover:bg-surface rounded-full shadow z-10 text-tx-2 ${arrowSize} ${arrowVisibility}`}
            aria-label="Siguiente foto"
          >
            <ChevronRight className={iconSize} />
          </button>

          <div
            className={`absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 ${compact ? "bottom-1" : "bottom-2"}`}
          >
            {images.map((_, i) =>
              compact ? (
                <span
                  key={i}
                  className={`rounded-full ${dotSize}`}
                  style={{
                    backgroundColor:
                      i === selectedIndex ? "white" : "rgba(255,255,255,0.5)",
                  }}
                />
              ) : (
                <button
                  key={i}
                  onClick={(e) => scrollTo(e, i)}
                  aria-label={`Ir a foto ${i + 1}`}
                  className={`rounded-full ${dotSize}`}
                  style={{
                    backgroundColor:
                      i === selectedIndex ? "white" : "rgba(255,255,255,0.5)",
                  }}
                />
              ),
            )}
          </div>
        </>
      )}
    </div>
  );
}
