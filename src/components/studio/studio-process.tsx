import {
  ArrowRight,
  Clapperboard,
  Image as ImageIcon,
  PenLine,
  Play,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { SAMPLE_MEDIA } from "@/lib/vidora-store";
import { cn } from "@/lib/utils";

const PROCESS = {
  image: {
    eyebrow: "Image Studio",
    title: "From words to a finished frame.",
    steps: [
      { label: "Describe", icon: PenLine },
      { label: "Set the frame", icon: SlidersHorizontal },
      { label: "Generate", icon: Sparkles },
    ],
  },
  video: {
    eyebrow: "Video Studio",
    title: "Direct your story, frame by frame.",
    steps: [
      { label: "Describe", icon: PenLine },
      { label: "Direct motion", icon: Clapperboard },
      { label: "Generate", icon: Play },
    ],
  },
} as const;

export function StudioProcess({ kind }: { kind: keyof typeof PROCESS }) {
  const content = PROCESS[kind];
  const isVideo = kind === "video";

  return (
    <section className="mt-5 grid overflow-hidden rounded-2xl border border-border bg-surface md:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex flex-col justify-center p-5 sm:p-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-primary-soft">
          {content.eyebrow}
        </p>
        <h2 className="mt-2 max-w-md text-xl font-medium tracking-[-0.025em] text-foreground sm:text-2xl">
          {content.title}
        </h2>
        <div className="mt-6 flex items-center gap-2 sm:gap-3">
          {content.steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.label} className="contents">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border",
                      index === 0
                        ? "border-primary/40 bg-primary/10 text-primary-soft"
                        : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    <Icon className="size-3.5" strokeWidth={1.7} />
                  </span>
                  <span className="truncate text-[11px] font-medium text-muted-foreground sm:text-xs">
                    {step.label}
                  </span>
                </div>
                {index < content.steps.length - 1 && (
                  <ArrowRight className="size-3.5 shrink-0 text-border-strong" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className="relative hidden min-h-40 overflow-hidden border-l border-border bg-background md:block"
        aria-hidden="true"
      >
        <img
          src={isVideo ? SAMPLE_MEDIA.cinema : SAMPLE_MEDIA.product}
          alt=""
          className="motion-media absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-background/35" />
        <div className="motion-float absolute left-5 top-5 max-w-[190px] rounded-xl border border-border bg-surface/95 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[11px] font-medium text-foreground">
            {isVideo ? (
              <Clapperboard className="size-3.5 text-primary-soft" />
            ) : (
              <ImageIcon className="size-3.5 text-primary-soft" />
            )}
            {isVideo ? "Slow cinematic push in" : "Soft studio light, quiet frame"}
          </div>
          <div className="mt-2.5 space-y-1.5">
            <div className="h-1 w-full rounded-full bg-border" />
            <div className="h-1 w-2/3 rounded-full bg-border" />
          </div>
        </div>
        <div className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full border border-border-strong bg-background text-primary-soft">
          {isVideo ? (
            <Play className="ml-0.5 size-4 fill-current" />
          ) : (
            <Sparkles className="size-4" />
          )}
        </div>
      </div>
    </section>
  );
}
