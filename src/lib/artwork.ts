import architecture from "@/assets/artwork/parametric-pavilion.webp.asset.json";
import product from "@/assets/artwork/glass-botanical.webp.asset.json";
import cinema from "@/assets/artwork/aurora-world.webp.asset.json";
import portrait from "@/assets/artwork/android-muse.webp.asset.json";

export const CREATIVE_ARTWORK = {
  architecture: architecture.url,
  product: product.url,
  cinema: cinema.url,
  portrait: portrait.url,
};
export function refreshPlaceholder(url: string): string {
  for (const [key, value] of Object.entries(CREATIVE_ARTWORK)) {
    if (url.includes(`sample-${key}`)) return value;
  }
  return url;
}
