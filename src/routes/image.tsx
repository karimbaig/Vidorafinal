import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/vidora/brand-mark";
import {
  ChoiceGrid,
  ControlLabel,
  CreditCost,
  ModelSelect,
  OptionSelect,
  StudioTour,
} from "@/components/studio/creation-controls";
import {
  clampImagePrompt,
  IMAGE_PROMPT_MAX_LENGTH,
  getCreationCost,
  IMAGE_MODELS,
} from "@/lib/creation-options";
import { SAMPLE_MEDIA, useVidora } from "@/lib/vidora-store";

type AspectRatio = "1:1" | "16:9" | "4:5";
type ImageStyle = "editorial" | "studio" | "cinematic";
interface ImageSearch {
  prompt?: string;
  model?: string;
  ratio?: AspectRatio;
  style?: ImageStyle;
}

export const Route = createFileRoute("/image")({
  validateSearch: (search: Record<string, unknown>): ImageSearch => ({
    ...(typeof search["prompt"] === "string" ? { prompt: search["prompt"] } : {}),
    ...(typeof search["model"] === "string" ? { model: search["model"] } : {}),
    ...(typeof search["ratio"] === "string" && ["1:1", "16:9", "4:5"].includes(search["ratio"])
      ? { ratio: search["ratio"] as AspectRatio }
      : {}),
    ...(typeof search["style"] === "string" &&
    ["editorial", "studio", "cinematic"].includes(search["style"])
      ? { style: search["style"] as ImageStyle }
      : {}),
  }),
  head: () => ({
    meta: [
      { title: "Image Studio — Vidora" },
      {
        name: "description",
        content: "Generate high-craft editorial images with reference uploads and aspect controls.",
      },
      { property: "og:title", content: "Image Studio — Vidora" },
      {
        property: "og:description",
        content: "Generate high-craft editorial images with reference uploads and aspect controls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ImageStudioPage,
});

function ImageStudioPage() {
  const search = Route.useSearch();
  const { assets, addAsset, spendCreatorCoins } = useVidora();
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [prompt, setPrompt] = React.useState(clampImagePrompt(search.prompt ?? ""));
  const [model, setModel] = React.useState(
    IMAGE_MODELS.some((item) => item.id === search.model) ? search.model! : IMAGE_MODELS[0]!.id,
  );
  const [ratio, setRatio] = React.useState<AspectRatio>(search.ratio ?? "16:9");
  const [style, setStyle] = React.useState<ImageStyle>(search.style ?? "editorial");
  const [quality, setQuality] = React.useState("2K");
  const [referenceName, setReferenceName] = React.useState<string | null>(null);
  const [referenceUrl, setReferenceUrl] = React.useState<string | null>(null);
  const [generating, setGenerating] = React.useState(false);
  const [activePreview, setActivePreview] = React.useState<{
    url: string;
    title: string;
    meta: string;
  } | null>(() => {
    const first = assets.find((asset) => asset.type === "image");
    return first?.thumbnailUrl
      ? { url: first.thumbnailUrl, title: first.title, meta: first.meta }
      : null;
  });
  const recentImages = assets.filter((asset) => asset.type === "image").slice(0, 6);
  const selectedModel = IMAGE_MODELS.find((item) => item.id === model) ?? IMAGE_MODELS[0]!;

  const handleRefFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setReferenceName(file.name);
    setReferenceUrl(URL.createObjectURL(file));
    event.target.value = "";
  };
  const handleGenerate = () => {
    const trimmed = prompt.trim();
    if (!trimmed) {
      toast.error("Describe the image you want to create.");
      return;
    }
    if (!spendCreatorCoins(getCreationCost("image"))) {
      toast.error("Not enough Creator Coins. Top up from My Vidora.");
      return;
    }
    setGenerating(true);
    window.setTimeout(() => {
      const pool = [
        SAMPLE_MEDIA.architecture,
        SAMPLE_MEDIA.product,
        SAMPLE_MEDIA.cinema,
        SAMPLE_MEDIA.portrait,
      ];
      const chosen = pool[trimmed.length % pool.length] ?? SAMPLE_MEDIA.product;
      const title = trimmed.slice(0, 42);
      const meta = `${ratio} · ${quality} · ${selectedModel.name}`;
      addAsset({
        id: `ast-img-${Date.now().toString(36)}`,
        title,
        type: "image",
        createdAt: "Just now",
        meta,
        prompt: trimmed,
        thumbnailUrl: chosen,
        sizeLabel: "2.6 MB",
      });
      setActivePreview({ url: chosen, title, meta });
      setGenerating(false);
      toast.success("Image generated (demo simulation)");
    }, 1100);
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-5 md:px-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Image Studio</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Choose a model, set the frame, and create.
        </p>
      </div>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <section className="space-y-4 rounded-xl border border-border bg-surface p-4">
          <div id="image-model">
            <ModelSelect models={IMAGE_MODELS} value={model} onChange={setModel} />
          </div>
          <div id="image-prompt">
            <ControlLabel htmlFor="img-prompt">Prompt</ControlLabel>
            <textarea
              id="img-prompt"
              rows={4}
              maxLength={IMAGE_PROMPT_MAX_LENGTH}
              value={prompt}
              onChange={(event) => setPrompt(clampImagePrompt(event.target.value))}
              placeholder="Describe the subject, lighting, and composition…"
              className="mt-1.5 w-full resize-none rounded-lg border border-border bg-background p-3 text-sm leading-6 text-foreground placeholder:text-muted-foreground focus:border-primary/40 focus:outline-hidden"
            />
            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
              <span>Maximum 5,000 characters</span>
              <span>{prompt.length.toLocaleString()} / 5,000</span>
            </div>
          </div>
          <div>
            <ControlLabel>Reference image (optional)</ControlLabel>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleRefFile}
              className="hidden"
            />
            {referenceName ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  {referenceUrl && (
                    <img
                      src={referenceUrl}
                      alt={referenceName}
                      className="size-7 rounded object-cover"
                    />
                  )}
                  <span className="truncate text-xs text-foreground">{referenceName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReferenceName(null);
                    setReferenceUrl(null);
                  }}
                  aria-label="Remove reference image"
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border-strong bg-background text-[11px] text-muted-foreground hover:border-primary/50 hover:text-foreground cursor-pointer"
              >
                <Upload className="size-3.5" />
                Add reference
              </button>
            )}
          </div>
          <ChoiceGrid
            label="Dimensions"
            value={ratio}
            onChange={setRatio}
            options={[
              { value: "1:1", label: "1:1 Square" },
              { value: "16:9", label: "16:9 Wide" },
              { value: "4:5", label: "4:5 Portrait" },
            ]}
          />
          <ChoiceGrid
            label="Style"
            value={style}
            onChange={setStyle}
            options={[
              { value: "editorial", label: "Editorial" },
              { value: "studio", label: "Studio" },
              { value: "cinematic", label: "Cinematic" },
            ]}
          />
          <OptionSelect
            label="Resolution"
            ariaLabel="Image resolution"
            value={quality}
            onChange={setQuality}
            options={[
              { value: "1K", label: "1K · Fast draft" },
              { value: "2K", label: "2K · High quality" },
              { value: "4K", label: "4K · Final detail" },
            ]}
          />
          <div className="flex items-center justify-between border-t border-border pt-3">
            <CreditCost cost={getCreationCost("image")} />
            <span className="text-[10px] text-muted-foreground">Demo generation</span>
          </div>
          <Button
            id="image-generate"
            onClick={handleGenerate}
            disabled={generating || !prompt.trim()}
            className="h-10 w-full rounded-lg"
          >
            {generating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ImageIcon className="size-4" />
            )}
            {generating ? "Generating…" : "Generate image"}
          </Button>
        </section>

        <div className="min-w-0 space-y-4">
          <section className="overflow-hidden rounded-xl border border-border bg-surface">
            {generating ? (
              <div className="flex aspect-video flex-col items-center justify-center bg-background p-6 text-center">
                <Loader2 className="size-6 animate-spin text-primary-soft" />
                <p className="mt-3 text-sm font-medium text-foreground">Creating your frame</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {selectedModel.name} · {ratio} · {quality}
                </p>
              </div>
            ) : activePreview ? (
              <>
                <div className="flex max-h-[500px] items-center justify-center bg-background">
                  <img
                    src={activePreview.url}
                    alt={activePreview.title}
                    className="max-h-[500px] w-full object-contain"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {activePreview.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{activePreview.meta}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toast("Image download simulated")}
                  >
                    <Download className="size-3.5" />
                    Download
                  </Button>
                </div>
              </>
            ) : (
              <EmptyState
                icon={ImageIcon}
                title="Your image appears here"
                description="Start with a prompt, then choose the model and frame."
                className="aspect-video rounded-none border-0 py-12"
              />
            )}
          </section>
          <section>
            <h2 className="text-xs font-medium text-foreground">Recent images</h2>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {recentImages.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() =>
                    image.thumbnailUrl &&
                    setActivePreview({
                      url: image.thumbnailUrl,
                      title: image.title,
                      meta: image.meta,
                    })
                  }
                  className="overflow-hidden rounded-lg border border-border bg-surface text-left hover:border-border-strong cursor-pointer"
                >
                  {image.thumbnailUrl && (
                    <img
                      src={image.thumbnailUrl}
                      alt={image.title}
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                  )}
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-foreground">{image.title}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{image.meta}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      <StudioTour
        studio="image"
        steps={[
          {
            targetId: "image-model",
            title: "Pick an image model",
            body: "Start with Nano Banana 2 for detailed images, or compare the other available model families.",
          },
          {
            targetId: "image-prompt",
            title: "Describe your frame",
            body: "Write the subject and mood. Add a reference only when you want to guide an existing image.",
          },
          {
            targetId: "image-generate",
            title: "Check and generate",
            body: "Dimensions, style, resolution, and coin cost stay visible. Generate when everything looks right.",
          },
        ]}
      />
    </div>
  );
}
