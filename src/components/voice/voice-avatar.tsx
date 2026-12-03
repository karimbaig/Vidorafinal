import clara from "@/assets/voices/clara.webp.asset.json";
import alex from "@/assets/voices/alex.webp.asset.json";
import sam from "@/assets/voices/sam.webp.asset.json";
import noor from "@/assets/voices/noor.webp.asset.json";
import marcus from "@/assets/voices/marcus.webp.asset.json";
import elena from "@/assets/voices/elena.webp.asset.json";
import sora from "@/assets/voices/sora.webp.asset.json";
import narrator from "@/assets/voices/narrator.webp.asset.json";
import { cn } from "@/lib/utils";

const PORTRAITS: Record<string, string> = {
  "v-clara": clara.url,
  "v-alex": alex.url,
  "v-sam": sam.url,
  "v-noor": noor.url,
  "v-marcus": marcus.url,
  "v-elena": elena.url,
  "v-sora": sora.url,
};
const FALLBACKS = [narrator.url, noor.url, alex.url, elena.url];
export function voicePortrait(id: string): string {
  const hash = [...id].reduce((total, char) => total + char.charCodeAt(0), 0);
  return PORTRAITS[id] ?? FALLBACKS[hash % FALLBACKS.length] ?? narrator.url;
}
export function VoiceAvatar({
  id,
  name,
  className,
}: {
  id: string;
  name?: string;
  className?: string;
}) {
  return (
    <img
      src={voicePortrait(id)}
      alt={name ? `${name} voice avatar` : ""}
      className={cn("size-10 shrink-0 rounded-full border border-border object-cover", className)}
    />
  );
}
