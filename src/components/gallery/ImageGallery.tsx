import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Galería de imágenes deslizable.
 *  - Se desplaza con el dedo, la rueda/trackpad, las flechas o el teclado.
 *  - Usa scroll-snap nativo del navegador: sin librerías ni animaciones en JS,
 *    así se mantiene fluida también en celulares modestos.
 *  - Al tocar una imagen se abre ampliada a pantalla completa.
 */

type Fit = "cover" | "contain";

/** Lleva el índice visible de un carrusel horizontal y permite moverlo. */
const useCarousel = (count: number) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const frame = useRef(0);

  const onScroll = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = trackRef.current;
      if (!el || el.clientWidth === 0) return;
      setIndex(
        Math.min(
          count - 1,
          Math.max(0, Math.round(el.scrollLeft / el.clientWidth)),
        ),
      );
    });
  }, [count]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const goTo = useCallback(
    (i: number, behavior: ScrollBehavior = "smooth") => {
      const el = trackRef.current;
      if (!el) return;
      const target = (i + count) % count; // al pasar del final vuelve al inicio
      el.scrollTo({ left: target * el.clientWidth, behavior });
    },
    [count],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(index - 1);
    }
  };

  return { trackRef, index, onScroll, goTo, onKeyDown };
};

const ArrowButton = ({
  side,
  onClick,
  label,
  className,
}: {
  side: "left" | "right";
  onClick: () => void;
  label: string;
  className?: string;
}) => (
  <button
    type="button"
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    className={cn(
      "absolute top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 sm:h-10 sm:w-10 items-center justify-center rounded-full",
      "border border-[rgb(11_15_59/0.12)] bg-white/95 text-navy shadow-[0_6px_20px_-8px_rgb(11_15_59/0.45)]",
      "transition-[transform,background-color] duration-200 hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet",
      side === "left" ? "left-2 sm:left-3" : "right-2 sm:right-3",
      className,
    )}
  >
    {side === "left" ? (
      <ChevronLeft size={20} aria-hidden="true" />
    ) : (
      <ChevronRight size={20} aria-hidden="true" />
    )}
  </button>
);

const Dots = ({
  count,
  index,
  onSelect,
  tone = "dark",
  className,
}: {
  count: number;
  index: number;
  onSelect: (i: number) => void;
  tone?: "dark" | "light";
  className?: string;
}) => (
  <div className={cn("flex items-center justify-center gap-1.5", className)}>
    {Array.from({ length: count }, (_, i) => (
      <button
        key={i}
        type="button"
        aria-label={`Ver imagen ${i + 1} de ${count}`}
        aria-current={i === index ? "true" : undefined}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(i);
        }}
        className="flex h-6 items-center px-0.5"
      >
        <span
          className={cn(
            "block h-1.5 rounded-full transition-all duration-300",
            i === index ? "w-6" : "w-1.5",
            tone === "dark"
              ? i === index
                ? "bg-violet"
                : "bg-navy/25"
              : i === index
                ? "bg-white"
                : "bg-white/40",
          )}
        />
      </button>
    ))}
  </div>
);

/* ------------------------------------------------------------------ */
/* Vista ampliada                                                     */
/* ------------------------------------------------------------------ */

const Lightbox = ({
  images,
  alt,
  start,
  onClose,
}: {
  images: string[];
  alt: string;
  start: number;
  onClose: () => void;
}) => {
  const { trackRef, index, onScroll, goTo, onKeyDown } = useCarousel(
    images.length,
  );
  const many = images.length > 1;

  // Abre directamente en la imagen que se tocó (sin animación)
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      goTo(start, "instant" as ScrollBehavior),
    );
    return () => cancelAnimationFrame(id);
  }, [goTo, start]);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-[#0B0F3B]/95 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          onKeyDown={onKeyDown}
          className="fixed inset-0 z-[101] flex flex-col outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0"
        >
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <Dialog.Description className="sr-only">
            Galería ampliada. Usa las flechas del teclado para cambiar de imagen
            y Escape para cerrar.
          </Dialog.Description>

          <div className="flex items-center justify-between px-4 py-3 text-white sm:px-6">
            <p className="min-w-0 truncate text-sm font-medium">
              {alt}
              {many && (
                <span className="ml-3 font-mono text-xs text-white/60">
                  {index + 1} / {images.length}
                </span>
              )}
            </p>
            <Dialog.Close
              aria-label="Cerrar"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X size={20} aria-hidden="true" />
            </Dialog.Close>
          </div>

          <div className="relative min-h-0 flex-1">
            <div
              ref={trackRef}
              onScroll={onScroll}
              className="hide-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
            >
              {images.map((src, i) => (
                <div
                  key={`${src}-${i}`}
                  className="flex h-full w-full shrink-0 snap-center items-center justify-center px-4 sm:px-16"
                >
                  <img
                    src={src}
                    alt={
                      many
                        ? `${alt} (imagen ${i + 1} de ${images.length})`
                        : alt
                    }
                    loading={Math.abs(i - start) <= 1 ? "eager" : "lazy"}
                    className="max-h-full max-w-full select-none object-contain"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
            {many && (
              <>
                <ArrowButton
                  side="left"
                  label="Imagen anterior"
                  onClick={() => goTo(index - 1)}
                  className="hidden sm:flex"
                />
                <ArrowButton
                  side="right"
                  label="Imagen siguiente"
                  onClick={() => goTo(index + 1)}
                  className="hidden sm:flex"
                />
              </>
            )}
          </div>

          {many && (
            <Dots
              count={images.length}
              index={index}
              onSelect={(i) => goTo(i)}
              tone="light"
              className="py-4"
            />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

/* ------------------------------------------------------------------ */
/* Galería                                                            */
/* ------------------------------------------------------------------ */

type ImageGalleryProps = {
  images: string[];
  /** Texto alternativo base (p. ej. el nombre del proyecto). */
  alt: string;
  /** Proporción del recuadro, como clase de Tailwind. */
  aspect?: string;
  /** cover recorta para llenar; contain muestra la imagen completa. */
  fit?: Fit;
  className?: string;
  /** Clases extra para cada imagen (p. ej. efectos de hover). */
  imageClassName?: string;
  /** Dónde van los puntos: sobre la imagen o debajo de ella. */
  dots?: "overlay" | "below";
  /** Etiqueta pequeña en la esquina superior izquierda (p. ej. la categoría). */
  badge?: React.ReactNode;
};

const ImageGallery = ({
  images: raw,
  alt,
  aspect = "aspect-[16/10]",
  fit = "cover",
  className,
  imageClassName,
  dots = "overlay",
  badge,
}: ImageGalleryProps) => {
  const images = raw.filter(Boolean);
  const { trackRef, index, onScroll, goTo, onKeyDown } = useCarousel(
    images.length,
  );
  const [zoomAt, setZoomAt] = useState<number | null>(null);
  const many = images.length > 1;

  if (images.length === 0) return null;

  return (
    <div className={cn("group/gallery relative", className)}>
      <div className={cn("relative overflow-hidden", aspect)}>
        <div
          ref={trackRef}
          onScroll={onScroll}
          onKeyDown={many ? onKeyDown : undefined}
          tabIndex={many ? 0 : undefined}
          role={many ? "region" : undefined}
          aria-roledescription={many ? "carrusel" : undefined}
          aria-label={
            many ? `Galería de ${alt}: ${images.length} imágenes` : undefined
          }
          className="hide-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet"
        >
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setZoomAt(i)}
              aria-label={`Ampliar imagen ${i + 1}${many ? ` de ${images.length}` : ""}`}
              className="relative h-full w-full shrink-0 cursor-zoom-in snap-center snap-always overflow-hidden"
            >
              <img
                src={src}
                alt={
                  many ? `${alt} (imagen ${i + 1} de ${images.length})` : alt
                }
                loading="lazy"
                decoding="async"
                draggable={false}
                className={cn(
                  "h-full w-full select-none",
                  fit === "cover" ? "object-cover" : "object-contain",
                  imageClassName,
                )}
              />
            </button>
          ))}
        </div>

        {badge && (
          <div className="pointer-events-none absolute left-4 top-4 z-10">
            {badge}
          </div>
        )}

        {fit === "cover" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full bg-navy/80 px-2.5 py-1 font-mono text-[10px] text-white opacity-0 transition-opacity duration-300 group-hover/gallery:opacity-100"
          >
            <Expand size={11} />
            {many ? `${index + 1} / ${images.length}` : "Ampliar"}
          </span>
        )}

        {many && (
          <>
            <ArrowButton
              side="left"
              label="Imagen anterior"
              onClick={() => goTo(index - 1)}
              className="opacity-90 md:opacity-0 md:group-hover/gallery:opacity-100 md:focus-visible:opacity-100"
            />
            <ArrowButton
              side="right"
              label="Imagen siguiente"
              onClick={() => goTo(index + 1)}
              className="opacity-90 md:opacity-0 md:group-hover/gallery:opacity-100 md:focus-visible:opacity-100"
            />
            {dots === "overlay" && (
              <Dots
                count={images.length}
                index={index}
                onSelect={(i) => goTo(i)}
                tone="light"
                className="absolute inset-x-0 bottom-1 z-10 [&_span]:shadow-[0_0_0_1px_rgb(11_15_59/0.25)]"
              />
            )}
          </>
        )}
      </div>

      {many && dots === "below" && (
        <Dots
          count={images.length}
          index={index}
          onSelect={(i) => goTo(i)}
          className="mt-3"
        />
      )}

      {zoomAt !== null && (
        <Lightbox
          images={images}
          alt={alt}
          start={zoomAt}
          onClose={() => setZoomAt(null)}
        />
      )}
    </div>
  );
};

export default ImageGallery;
