import React from "react";
import { ENTER_DELAY, Reveal, TextReveal, type TextSegment } from "@/components/motion";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow: string;
  title: TextSegment[];
  description?: string;
  align?: "center" | "left";
  children?: React.ReactNode;
};

/** Fondo decorativo de las cabeceras: resplandor + líneas de nivel. */
export const Atmosphere = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
    <div className="brand-pattern absolute inset-0">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent from-10% to-paper to-95%" />
    </div>
  </div>
);

const PageHeader = ({ eyebrow, title, description, align = "center", children }: PageHeaderProps) => (
  <header className="relative overflow-hidden pb-14 pt-40 sm:pt-44">
    <Atmosphere />
    <div
      className={cn(
        "relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8",
        align === "center" && "text-center"
      )}
    >
      <Reveal immediate delay={ENTER_DELAY} y={14}>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <TextReveal
        as="h1"
        immediate
        delay={ENTER_DELAY + 0.08}
        segments={title}
        className={cn(
          "mt-5 max-w-4xl text-[2.6rem] font-extrabold leading-[1.02] tracking-[-0.01em] text-fg sm:text-6xl lg:text-7xl",
          align === "center" && "mx-auto"
        )}
      />
      {description && (
        <Reveal immediate delay={ENTER_DELAY + 0.35} y={18}>
          <p
            className={cn(
              "mt-6 max-w-2xl text-base leading-relaxed text-soft sm:text-lg",
              align === "center" && "mx-auto"
            )}
          >
            {description}
          </p>
        </Reveal>
      )}
      {children && (
        <Reveal immediate delay={ENTER_DELAY + 0.5} y={18}>
          <div className="mt-8">{children}</div>
        </Reveal>
      )}
    </div>
  </header>
);

export default PageHeader;
