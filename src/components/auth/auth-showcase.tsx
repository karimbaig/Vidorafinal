import * as React from "react";
import { AudioWaveform, Film, Image as ImageIcon, Orbit, Pause, Play } from "lucide-react";
import { VidoraMark } from "@/components/vidora/brand-mark";
import { Button } from "@/components/ui/button";
import { CREATIVE_ARTWORK } from "@/lib/artwork";
import showcaseVideo from "@/assets/alpine-showcase.mp4.asset.json";
import showcasePoster from "@/assets/alpine-poster.webp.asset.json";
import { cn } from "@/lib/utils";

const BARS = [12, 19, 28, 16, 36, 44, 23, 32, 18, 40, 29, 15, 24, 34, 20, 12];

export function AuthShowcase() {
  const [playing, setPlaying] = React.useState(true);
  const [visible, setVisible] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(true);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  React.useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1280px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setVisible(desktop.matches && document.visibilityState === "visible");
      setReducedMotion(
        motion.matches || document.documentElement.dataset["reduceMotion"] === "true",
      );
    };
    update();
    desktop.addEventListener("change", update);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-reduce-motion"],
    });
    return () => {
      desktop.removeEventListener("change", update);
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      observer.disconnect();
    };
  }, []);
  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing && visible && !reducedMotion) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [playing, visible, reducedMotion]);
  return (
    <section
      aria-label="Vidora creative showcase"
      className="auth-showcase-panel relative hidden min-h-dvh overflow-hidden border-r border-border bg-sidebar xl:flex xl:w-[44%] xl:flex-col xl:justify-center xl:px-8 xl:py-8 2xl:px-12"
    >
      <div className="mx-auto w-full max-w-lg pt-16">
        <div
          className={cn(
            "logo-universe relative isolate mx-auto aspect-square w-full",
            (!playing || !visible) && "logo-universe-paused",
          )}
        >
          <svg
            className="logo-orbits absolute inset-0 h-full w-full text-primary-soft"
            viewBox="0 0 500 500"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="logo-orbit-light">
                <stop stopColor="var(--primary)" stopOpacity=".1" />
                <stop offset=".4" stopColor="var(--primary-soft)" />
                <stop offset=".6" stopColor="var(--foreground)" stopOpacity=".6" />
                <stop offset="1" stopColor="var(--primary)" stopOpacity=".15" />
              </linearGradient>
            </defs>
            <ellipse
              cx="250"
              cy="250"
              rx="195"
              ry="92"
              transform="rotate(-25 250 250)"
              stroke="url(#logo-orbit-light)"
              strokeWidth="1.4"
            />
            <ellipse
              cx="250"
              cy="250"
              rx="167"
              ry="104"
              transform="rotate(25 250 250)"
              stroke="url(#logo-orbit-light)"
              strokeWidth=".8"
            />
            <ellipse
              cx="250"
              cy="250"
              rx="154"
              ry="76"
              transform="rotate(-25 250 250)"
              stroke="var(--primary)"
              strokeOpacity=".25"
              strokeWidth="14"
            />
          </svg>
          <div className="logo-center absolute left-[34%] top-[34%] z-20 flex aspect-square w-[32%] items-center justify-center">
            <VidoraMark className="h-full w-full" />
          </div>
          <div className="logo-tool logo-tool-assistant absolute left-[3%] top-[12%] z-10 w-[42%] rounded-lg p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-foreground">
              <Orbit className="size-4 shrink-0 text-primary-soft" />
              AI Assistant
            </div>
            <div className="mt-4 space-y-2">
              <span className="logo-text-line block h-1.5 w-[88%] rounded-full bg-primary-soft/60" />
              <span className="logo-text-line block h-1.5 w-[66%] rounded-full bg-primary-soft/35" />
              <span className="block h-1.5 w-[45%] rounded-full bg-primary-soft/20" />
            </div>
            <p className="mt-3 text-[9px] text-muted-foreground">An idea starts here.</p>
          </div>
          <div className="logo-tool logo-tool-voice absolute right-[2%] top-[9%] z-10 w-[42%] rounded-lg p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-medium text-foreground">
              <AudioWaveform className="size-4 shrink-0 text-primary-soft" />
              Voice Studio
            </div>
            <div className="mt-3 flex h-12 items-center justify-center gap-1" aria-hidden="true">
              {BARS.map((height, i) => (
                <span
                  key={i}
                  className="logo-voice-bar w-1 rounded-full bg-primary-soft"
                  style={{ height, animationDelay: `${i * 85}ms` }}
                />
              ))}
            </div>
            <p className="mt-1 text-[9px] text-muted-foreground">Find your voice.</p>
          </div>
          <div className="logo-tool logo-tool-image absolute bottom-[9%] left-[1%] z-30 w-[43%] overflow-hidden rounded-lg p-3">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-medium text-foreground">
              <ImageIcon className="size-4 shrink-0 text-primary-soft" />
              Image Generation
            </div>
            <div className="overflow-hidden rounded-md">
              <img
                src={CREATIVE_ARTWORK.product}
                alt="Iridescent glass botanical sculpture"
                className="logo-image aspect-[16/9] w-full object-cover"
              />
            </div>
          </div>
          <div className="logo-tool logo-tool-video absolute bottom-[6%] right-[1%] z-30 w-[43%] overflow-hidden rounded-lg p-3">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-medium text-foreground">
              <Film className="size-4 shrink-0 text-primary-soft" />
              Video Creation
            </div>
            <div className="relative overflow-hidden rounded-md">
              <video
                ref={videoRef}
                src={visible && !reducedMotion ? showcaseVideo.url : undefined}
                poster={showcasePoster.url}
                muted
                loop
                playsInline
                preload="none"
                aria-label="Clouds drifting over the Alpine mountains"
                className="aspect-[16/9] w-full object-cover"
              />
              <span className="pointer-events-none absolute inset-0 m-auto flex size-7 items-center justify-center rounded-full border border-border-strong bg-background/70 text-foreground backdrop-blur-md">
                <Play className="size-3" />
              </span>
              <div className="absolute inset-x-2 bottom-2 h-0.5 overflow-hidden rounded-full bg-foreground/30">
                <span className="logo-video-progress block h-full w-full origin-left bg-primary-soft" />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-medium text-foreground">One idea. Every possibility.</h1>
            <p className="mt-2 text-xs text-muted-foreground">
              Your voice, images, and stories. All in Vidora.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={playing ? "Pause showcase" : "Play showcase"}
            onClick={() => setPlaying((current) => !current)}
          >
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
        </div>
      </div>
    </section>
  );
}
