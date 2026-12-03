import * as React from "react";
import { ArrowUpRight, Check, Crown, Layers3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PLAN_CATALOG, useVidora, type BillingFrequency } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

const FREE_FEATURES = [
  "Explore Vidora Assistant",
  "Preview all four creative studios",
  "Organize work and assets",
  "Community support",
];

const PLAN_FEATURES = {
  creator: [
    "100 Credits every month",
    "Image, video, and voice creation",
    "Full asset library",
    "Standard support",
  ],
  business: [
    "350 Credits every month",
    "Higher creative throughput",
    "Team-ready workspace",
    "Priority support",
  ],
  elite: [
    "750 Credits every month",
    "Maximum monthly capacity",
    "High-volume production",
    "Priority support",
  ],
} as const;

export function PlanComparison({
  billing = "monthly",
  compact = false,
}: {
  billing?: BillingFrequency;
  compact?: boolean;
}) {
  const { activePlanId } = useVidora();

  return (
    <div className={cn("grid gap-3", compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-4")}>
      <article
        className={cn(
          "flex flex-col rounded-2xl border border-border bg-background p-5",
          compact && "p-4",
        )}
      >
        <div className="flex size-9 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground">
          <Layers3 className="size-4" strokeWidth={1.6} />
        </div>
        <div className="mt-5 flex items-center gap-2">
          <h3 className="text-lg font-semibold tracking-tight text-foreground">Free</h3>
          <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {activePlanId === null ? "Your plan" : "Free"}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">A clear way to explore Vidora.</p>
        <div className="mt-5 flex items-baseline gap-1.5">
          <span className="text-3xl font-semibold tracking-tight text-foreground">$0</span>
          <span className="text-xs text-muted-foreground">forever</span>
        </div>
        <Button variant="secondary" className="mt-5 w-full" disabled>
          {activePlanId === null ? "Your current plan" : "Free plan"}
        </Button>
        <ul className="mt-6 space-y-3 border-t border-border pt-5">
          {FREE_FEATURES.map((feature) => (
            <li
              key={feature}
              className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground"
            >
              <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" strokeWidth={1.8} />
              {feature}
            </li>
          ))}
        </ul>
      </article>

      {PLAN_CATALOG.map((plan, index) => {
        const isSelected = activePlanId === plan.id;
        const isCreator = plan.id === "creator";
        return (
          <article
            key={plan.id}
            className={cn(
              "relative flex flex-col rounded-2xl border bg-surface p-5 transition-colors",
              compact && "p-4",
              isSelected ? "border-primary-soft/60" : "border-border",
            )}
          >
            {isCreator && (
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary-foreground">
                <Crown className="size-3" strokeWidth={1.8} />
                Pro
              </span>
            )}
            <div className="flex size-9 items-center justify-center rounded-full border border-border-strong bg-elevated text-primary-soft">
              <Crown className="size-4" strokeWidth={1.6} />
            </div>
            <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
              {plan.name}
            </h3>
            <p className="mt-1 min-h-8 text-xs leading-relaxed text-muted-foreground">
              {plan.tagline}
            </p>
            <div className="mt-5 flex items-baseline gap-1.5">
              <span className="text-3xl font-semibold tracking-tight text-foreground">
                {plan.monthlyPrice}
              </span>
              <span className="text-xs text-muted-foreground">USD / month</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {billing === "annual"
                ? "Annual pricing is not published yet"
                : "Billed monthly · cancel anytime"}
            </p>
            <Button
              variant={isCreator ? "default" : "outline"}
              className="mt-5 w-full"
              disabled
              title="Plan changes are not available yet"
            >
              {isSelected ? "Your current plan" : `Choose ${plan.name}`}
              <ArrowUpRight className="size-3.5" />
            </Button>
            <ul className="mt-6 space-y-3 border-t border-border pt-5">
              <li className="text-xs font-medium text-foreground">
                {index === 0
                  ? "Everything in Free, plus:"
                  : `Everything in ${PLAN_CATALOG[index - 1]?.name}, plus:`}
              </li>
              {PLAN_FEATURES[plan.id].map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-foreground"
                >
                  <Check className="mt-0.5 size-3.5 shrink-0 text-primary-soft" strokeWidth={1.8} />
                  {feature}
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </div>
  );
}
