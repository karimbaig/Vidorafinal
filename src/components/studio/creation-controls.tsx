import * as React from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Coins,
  X,
  Box,
  Mic,
  Languages,
  Ratio,
  Clock3,
  Square,
  RectangleHorizontal,
  RectangleVertical,
  Newspaper,
  Camera,
  Film,
  Waves,
  Activity,
  Zap,
  Palette,
  Move,
  Scan,
  PenLine,
  Image,
  SlidersHorizontal,
  Gauge,
  type LucideIcon,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import type { CreationModel } from "@/lib/creation-options";
import { cn } from "@/lib/utils";
import { US, ES, FR, DE, JP, SA } from "country-flag-icons/react/3x2";
import { VoiceAvatar } from "@/components/voice/voice-avatar";

const flags: Record<string, React.ComponentType<{ className?: string }>> = {
  English: US,
  Spanish: ES,
  French: FR,
  German: DE,
  Japanese: JP,
  Arabic: SA,
};
function optionIcon(name: string, value: string): LucideIcon | null {
  const key = name.toLowerCase();
  if (key.includes("model") || key.includes("resolution")) return null;
  if (key === "ratio" || key.includes("aspect ratio") || key.includes("dimension"))
    return value === "1:1" ? Square : value === "16:9" ? RectangleHorizontal : RectangleVertical;
  if (key.includes("style"))
    return value === "editorial" ? Newspaper : value === "studio" ? Camera : Film;
  if (key.includes("motion"))
    return value === "subtle" ? Waves : value === "balanced" ? Activity : Zap;
  return controlIcon(name);
}
function OptionArtwork({ name, value }: { name: string; value: string }) {
  if (
    name.toLowerCase().includes("dimension") ||
    name.toLowerCase() === "ratio" ||
    name.toLowerCase().includes("aspect ratio")
  ) {
    const [w, h] = value.split(":").map(Number);
    if (w && h) {
      const width = 18 * Math.min(1, w / h);
      const height = 18 * Math.min(1, h / w);
      return (
        <svg
          viewBox="0 0 24 24"
          className="size-4 shrink-0 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <rect x={(24 - width) / 2} y={(24 - height) / 2} width={width} height={height} rx="2" />
        </svg>
      );
    }
  }
  if (name.toLowerCase().includes("voice")) return <VoiceAvatar id={value} className="size-8" />;
  const Flag = flags[value];
  if (name.toLowerCase().includes("language") && Flag)
    return <Flag className="h-4 w-6 shrink-0 rounded-sm" />;
  const Icon = optionIcon(name, value);
  return Icon ? (
    <Icon className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.7} />
  ) : null;
}

function controlIcon(name: string): LucideIcon {
  const key = name.toLowerCase();
  if (key.includes("model")) return Box;
  if (key.includes("language")) return Languages;
  if (key.includes("voice")) return Mic;
  if (key.includes("dimension") || key === "ratio" || key.includes("aspect ratio")) return Ratio;
  if (key.includes("duration")) return Clock3;
  if (key.includes("style")) return Palette;
  if (key.includes("motion")) return Activity;
  if (key.includes("resolution")) return Scan;
  if (key.includes("reference")) return Image;
  if (key.includes("speed")) return Gauge;
  if (key.includes("stability")) return SlidersHorizontal;
  return PenLine;
}

export function ControlLabel({ children, htmlFor }: { children: string; htmlFor?: string }) {
  const Icon = controlIcon(children);
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
    >
      <Icon className="size-3.5 shrink-0" strokeWidth={1.7} />
      {children}
    </label>
  );
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  detail?: string;
}

export function OptionSelect<T extends string>({
  value,
  options,
  onChange,
  label,
  ariaLabel,
  className,
  compact = false,
}: {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  label?: string | undefined;
  ariaLabel: string;
  className?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const active = options.find((option) => option.value === value) ?? options[0];
  const controlName = label ?? ariaLabel;
  const Icon = controlIcon(controlName);
  const selectedArtwork = /dimension|aspect ratio|^ratio$|style|theme|motion/i.test(controlName);

  return (
    <div className={cn("min-w-0", className)}>
      {label && (
        <span className="mb-1.5 block text-[11px] font-medium text-muted-foreground">{label}</span>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            type="button"
            aria-label={ariaLabel}
            className={cn(
              "flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-border bg-background text-left text-xs text-foreground transition-colors hover:border-border-strong cursor-pointer",
              compact ? "h-8 px-2.5" : "h-10 px-3",
            )}
          >
            {selectedArtwork ? (
              <OptionArtwork name={controlName} value={active?.value ?? value} />
            ) : (
              <Icon className="size-3.5 shrink-0 text-muted-foreground" strokeWidth={1.7} />
            )}
            <span className="min-w-0 flex-1 truncate">{active?.label ?? value}</span>
            <ChevronDown
              className={cn(
                "size-3.5 shrink-0 text-muted-foreground transition-transform",
                open && "rotate-180",
              )}
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          side="bottom"
          align="start"
          sideOffset={6}
          className="w-64 rounded-xl border-border bg-popover p-1.5"
        >
          {options.map((option) => (
            <Button
              variant="ghost"
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={cn(
                "flex h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-lg px-2.5 py-2 text-left cursor-pointer",
                option.value === value ? "bg-elevated" : "hover:bg-elevated/60",
              )}
            >
              <OptionArtwork name={label ?? ariaLabel} value={option.value} />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-foreground">{option.label}</span>
                {option.detail && (
                  <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                    {option.detail}
                  </span>
                )}
              </span>
              {option.value === value && <Check className="size-3.5 shrink-0 text-primary-soft" />}
            </Button>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function ModelSelect({
  models,
  value,
  onChange,
  compact = false,
}: {
  models: CreationModel[];
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
}) {
  return (
    <OptionSelect
      value={value}
      options={models.map((model) => ({
        value: model.id,
        label: model.name,
        detail: model.detail,
      }))}
      onChange={onChange}
      label={compact ? undefined : "Model"}
      ariaLabel="Choose generation model"
      compact={compact}
    />
  );
}

export function ChoiceGrid<T extends string>({
  value,
  options,
  onChange,
  label,
  columns,
}: {
  value: T;
  options: Array<SelectOption<T>>;
  onChange: (value: T) => void;
  label: string;
  columns?: number;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-[11px] font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5">
          {React.createElement(controlIcon(label), { className: "size-3.5", strokeWidth: 1.7 })}
          {label}
        </span>
      </legend>
      <div
        className="grid gap-1 rounded-lg border border-border bg-background p-1"
        style={{ gridTemplateColumns: `repeat(${columns ?? options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <Button
            variant="ghost"
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-8 min-w-0 gap-1 rounded-md px-1 text-[10px] [&_svg]:size-3 font-medium transition-colors cursor-pointer",
              option.value === value
                ? "bg-elevated text-foreground"
                : "text-muted-foreground hover:bg-elevated/60 hover:text-foreground",
            )}
          >
            <OptionArtwork name={label} value={option.value} />
            {option.label}
          </Button>
        ))}
      </div>
    </fieldset>
  );
}

export function CreditCost({ cost, compact = false }: { cost: number; compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-muted-foreground",
        compact ? "text-[11px]" : "text-xs",
      )}
      aria-label={`${cost} Creator Coins`}
    >
      <Coins className="size-3.5 text-primary-soft" strokeWidth={1.7} />
      <span className="font-medium text-foreground">{cost}</span>
      <span>Coins</span>
    </span>
  );
}

interface TourStep {
  targetId: string;
  title: string;
  body: string;
}

export function StudioTour({ studio, steps }: { studio: string; steps: TourStep[] }) {
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);
  const key = `vidora-studio-tour-${studio}`;
  const step = steps[index];

  React.useEffect(() => {
    try {
      if (!window.localStorage.getItem(key)) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, [key]);

  React.useEffect(() => {
    if (!open || !step) return;
    const target = document.getElementById(step.targetId);
    target?.classList.add("tour-focus");
    return () => target?.classList.remove("tour-focus");
  }, [open, step]);

  const close = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(key, "seen");
    } catch {
      // The walkthrough still works when browser storage is unavailable.
    }
  };

  if (!open || !step) return null;

  return (
    <aside
      aria-label={`${studio} quick tour`}
      className="fixed inset-x-3 bottom-20 z-50 rounded-xl border border-border-strong bg-popover p-4 shadow-2xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-80"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-soft">
          <CircleHelp className="size-4" strokeWidth={1.7} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-medium uppercase tracking-wider text-primary-soft">
            Step {index + 1} of {steps.length}
          </p>
          <h2 className="mt-1 text-sm font-semibold text-foreground">{step.title}</h2>
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{step.body}</p>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close tour"
          className="text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={close}
          className="text-xs text-muted-foreground hover:text-foreground cursor-pointer"
        >
          Skip tour
        </button>
        <Button
          size="sm"
          onClick={() =>
            index === steps.length - 1 ? close() : setIndex((current) => current + 1)
          }
        >
          {index === steps.length - 1 ? "Start creating" : "Next"}
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </aside>
  );
}
