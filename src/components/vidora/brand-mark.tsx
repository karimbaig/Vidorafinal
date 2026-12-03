import * as React from "react";
import { cn } from "@/lib/utils";
import vidoraSymbol from "@/assets/vidora-symbol.png.asset.json";
import vidoraWordmark from "@/assets/vidora-wordmark.png.asset.json";

export function VidoraMark({ className = "size-6" }: { className?: string }) {
  return (
    <img
      src={vidoraSymbol.url}
      alt=""
      aria-hidden="true"
      className={cn("block shrink-0 object-contain", className)}
    />
  );
}

export function VidoraWordmark({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  if (compact) return <VidoraMark className="size-7" />;

  return (
    <img
      src={vidoraWordmark.url}
      alt="Vidora"
      className={cn("block h-8 w-[97px] shrink-0 select-none object-contain", className)}
    />
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  fullWidth = false,
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  fullWidth?: boolean;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center rounded-lg border border-border bg-background p-1 gap-0.5",
        fullWidth && "w-full",
        className,
      )}
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap min-h-8",
              fullWidth && "flex-1",
              active
                ? "bg-elevated text-foreground border border-border-strong"
                : "text-muted-foreground hover:text-foreground border border-transparent",
            )}
          >
            {Icon && <Icon className="size-3.5 shrink-0" />}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface/60 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mb-3 flex size-10 items-center justify-center rounded-lg border border-border bg-elevated text-muted-foreground">
        <Icon className="size-4.5" />
      </div>
      <h3 className="text-sm font-medium text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
