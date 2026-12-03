import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, AudioLines, Clapperboard, Image as ImageIcon } from "lucide-react";
import { AssetVisual, STUDIO_IMAGES } from "@/components/vidora/asset-visual";
import { useVidora } from "@/lib/vidora-store";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title: "Work — Vidora" },
      {
        name: "description",
        content: "Launch Voice Studio, Image Studio, and Video Studio workspaces in Vidora.",
      },
      { property: "og:title", content: "Work — Vidora" },
      {
        property: "og:description",
        content: "Launch Voice Studio, Image Studio, and Video Studio workspaces in Vidora.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: WorkPage,
});

const STUDIOS = [
  {
    image: STUDIO_IMAGES.voice,
    title: "Voice Studio",
    description:
      "Write speech, record your own voice, or clone a vocal profile with speed and stability controls.",
    to: "/voice" as const,
    icon: AudioLines,
    meta: "Write · Record · Clone",
  },
  {
    image: STUDIO_IMAGES.image,
    title: "Image Studio",
    description:
      "Generate editorial visuals and studio frames with aspect-ratio and reference image controls.",
    to: "/image" as const,
    icon: ImageIcon,
    meta: "Text & Reference to Image",
  },
  {
    image: STUDIO_IMAGES.video,
    title: "Video Studio",
    description:
      "Direct motion clips, animate reference stills, and configure duration or talking delivery.",
    to: "/video" as const,
    icon: Clapperboard,
    meta: "Text & Image to Video",
  },
  {
    image: STUDIO_IMAGES.audio,
    title: "Audio & voices",
    description: "Build your voice library and keep narrations ready for every project.",
    to: "/voice" as const,
    icon: AudioLines,
    meta: "Narrations · Voice library",
  },
];

function WorkPage() {
  const { assets } = useVidora();
  const recent = assets.slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-5 md:px-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">Work</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Focused creative studios for voice, imagery, and motion.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STUDIOS.map((studio) => {
          const Icon = studio.icon;
          return (
            <Link
              key={studio.title}
              to={studio.to}
              className="group library-glass overflow-hidden rounded-lg text-left transition-colors hover:border-primary/40"
            >
              <div className="relative aspect-[16/10] overflow-hidden sm:aspect-[16/7]">
                <img
                  src={studio.image}
                  alt={studio.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-3 left-3 flex size-9 items-center justify-center rounded-lg border border-border-strong bg-background/70 text-primary-soft backdrop-blur-md">
                  <Icon className="size-4" />
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-foreground">{studio.title}</h2>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary-soft" />
                </div>
                <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">{studio.meta}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Recent work</h2>
          <Link to="/assets" className="text-xs font-medium text-primary-soft hover:underline">
            View all assets
          </Link>
        </div>

        {recent.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">
            Your first creation will appear here.
          </p>
        )}
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((item) => (
            <Link
              key={item.id}
              to="/assets"
              className="group library-glass overflow-hidden rounded-lg transition-colors hover:border-primary/40"
            >
              <AssetVisual item={item} />
              <div className="p-3">
                <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
                <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{item.meta}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
