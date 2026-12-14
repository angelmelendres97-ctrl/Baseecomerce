import React from "react";
import { ArrowRight, Check } from "lucide-react";
import { Plan } from "@/data/pricingData";
import { SpotlightCard } from "@/components/motion";
import { cn } from "@/lib/utils";

interface PlanCardProps {
  plan: Plan;
  /** Texto del botón (incluye el descuento cuando aplica). */
  cta: string;
  onClick: () => void;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, cta, onClick }) => {
  const included = plan.features.filter((f) => f.included).slice(0, 6);

  return (
    <div className={cn("relative h-full", plan.highlighted && "lg:-translate-y-4")}>
      {plan.highlighted && (
        <div className="absolute -top-3.5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
          Más popular
        </div>
      )}

      <SpotlightCard tilt highlighted={plan.highlighted} onClick={onClick} innerClassName="p-7">
        <div className="flex h-full flex-col">
          <h3 className="font-display text-xl font-bold text-fg">{plan.name}</h3>
          <p className="mt-2 min-h-[68px] text-sm leading-relaxed text-soft">
            {plan.description}
          </p>

          <div className="mt-6 flex items-end gap-2">
            <span className="mb-2 font-mono text-xs uppercase tracking-[0.2em] text-soft">
              USD
            </span>
            <span
              className={cn(
                "font-display text-6xl font-extrabold leading-none tracking-[-0.01em]",
                plan.highlighted ? "text-gradient" : "text-fg"
              )}
            >
              {plan.price}
            </span>
          </div>

          {plan.icons && (
            <div className="mt-6 flex gap-2">
              {plan.icons.map((icon) => (
                <span
                  key={icon.name}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand"
                >
                  <icon.component size={17} aria-hidden="true" />
                </span>
              ))}
            </div>
          )}

          <div className="hairline my-6" />

          <ul className="flex-grow space-y-3">
            {included.map((feature) => (
              <li key={feature.text} className="flex items-start gap-3 text-sm text-fg/90">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                  <Check size={12} strokeWidth={3} aria-hidden="true" />
                </span>
                {feature.text}
              </li>
            ))}
          </ul>

          <button
            type="button"
            className={cn("group mt-8 w-full", plan.highlighted ? "btn-primary" : "btn-ghost")}
          >
            <span className="relative z-10">{cta}</span>
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>
        </div>
      </SpotlightCard>
    </div>
  );
};

export default PlanCard;
