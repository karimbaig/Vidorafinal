import { AudioLines, Clapperboard, Image, Mic, Play } from "lucide-react";
import { CREATIVE_ARTWORK, refreshPlaceholder } from "@/lib/artwork";
import type { AssetItem, AssetType } from "@/lib/vidora-store";

export const STUDIO_IMAGES = {
  voice: CREATIVE_ARTWORK.portrait,
  image: CREATIVE_ARTWORK.product,
  video: CREATIVE_ARTWORK.cinema,
  audio: CREATIVE_ARTWORK.architecture,
};
export function assetIcon(type: AssetType) {
  return type === "image"
    ? Image
    : type === "video"
      ? Clapperboard
      : type === "voice"
        ? Mic
        : AudioLines;
}
export function AssetVisual({ item }: { item: AssetItem }) {
  const Icon = assetIcon(item.type);
  const audio = item.type === "audio" || item.type === "voice";
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-background">
      <img
        src={item.thumbnailUrl ? refreshPlaceholder(item.thumbnailUrl) : STUDIO_IMAGES[item.type]}
        alt={item.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-background/75 px-2 py-1 text-[10px] font-medium capitalize text-foreground backdrop-blur-md">
        <Icon className="size-3" />
        {item.type}
      </span>
      {(audio || item.type === "video") && (
        <span className="absolute bottom-3 right-3 flex size-8 items-center justify-center rounded-full border border-border-strong bg-background/70 text-foreground backdrop-blur-md">
          <Play className="size-3.5" />
        </span>
      )}
      {audio && (
        <div
          className="absolute bottom-3 left-3 flex h-7 items-center gap-0.5 rounded-md bg-background/65 px-2 backdrop-blur-md"
          aria-hidden="true"
        >
          {[8, 15, 10, 22, 16, 25, 12, 18, 8, 23, 16, 10, 20, 13, 7, 15, 21, 10].map(
            (height, index) => (
              <span key={index} className="w-0.5 rounded-full bg-primary-soft" style={{ height }} />
            ),
          )}
        </div>
      )}
    </div>
  );
}
