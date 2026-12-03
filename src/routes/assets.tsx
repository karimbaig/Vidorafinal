import * as React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AudioLines, Download, FolderKanban, Play, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AssetVisual } from "@/components/vidora/asset-visual";
import { EmptyState, SegmentedControl } from "@/components/vidora/brand-mark";
import { playSimulatedVoice, useVidora, type AssetItem, type AssetType } from "@/lib/vidora-store";

export const Route = createFileRoute("/assets")({
  head: () => ({
    meta: [
      { title: "Assets — Vidora" },
      {
        name: "description",
        content:
          "Browse, search, preview, and manage generated images, videos, and audio in Vidora.",
      },
      { property: "og:title", content: "Assets — Vidora" },
      {
        property: "og:description",
        content:
          "Browse, search, preview, and manage generated images, videos, and audio in Vidora.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AssetsPage,
});

type FilterType = "all" | AssetType;

function AssetsPage() {
  const { assets, deleteAsset } = useVidora();
  const [filter, setFilter] = React.useState<FilterType>("all");
  const [query, setQuery] = React.useState("");
  const [sort, setSort] = React.useState<"newest" | "name">("newest");
  const [selected, setSelected] = React.useState<AssetItem | null>(null);

  const filtered = React.useMemo(() => {
    const list = assets.filter((item) => {
      if (filter !== "all" && item.type !== filter) return false;
      if (!query.trim()) return true;
      return `${item.title} ${item.meta} ${item.prompt ?? ""}`
        .toLowerCase()
        .includes(query.trim().toLowerCase());
    });
    if (sort === "name") return [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [assets, filter, query, sort]);

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-5 md:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Assets
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your images, films, and voices. All in one place.
          </p>
        </div>

        <div className="overflow-x-auto pb-1 sm:pb-0">
          <SegmentedControl<FilterType>
            value={filter}
            onChange={setFilter}
            options={[
              { value: "all", label: "All" },
              { value: "image", label: "Images" },
              { value: "video", label: "Videos" },
              { value: "audio", label: "Audio" },
              { value: "voice", label: "Voices" },
            ]}
          />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search assets"
            placeholder="Search assets…"
            className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-border-strong focus:outline-hidden"
          />
        </div>
        <SegmentedControl<"newest" | "name">
          value={sort}
          onChange={setSort}
          options={[
            { value: "newest", label: "Newest" },
            { value: "name", label: "A–Z" },
          ]}
        />
      </div>

      <div className="mt-4">
        <p className="mb-3 text-[11px] text-muted-foreground">
          {filtered.length} {filtered.length === 1 ? "asset" : "assets"}
        </p>
        {filtered.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No assets found"
            description={
              query
                ? "Try clearing your search or switching asset filters."
                : "Items you generate in Voice, Image, or Video Studio will appear here."
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => {
              return (
                <Button
                  variant="ghost"
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className="group library-glass block h-auto w-full overflow-hidden rounded-lg p-0 text-left whitespace-normal transition-colors hover:border-primary/40"
                >
                  <AssetVisual item={item} />

                  <div className="p-3.5">
                    <p className="truncate text-xs font-medium text-foreground">{item.title}</p>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                      <span className="truncate">{item.meta}</span>
                      <span className="shrink-0">{item.sizeLabel}</span>
                    </div>
                  </div>
                </Button>
              );
            })}
          </div>
        )}
      </div>

      {/* Asset Detail Dialog */}
      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="border-border bg-surface sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base font-semibold">{selected.title}</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {selected.meta} · {selected.sizeLabel} · {selected.createdAt}
                </DialogDescription>
              </DialogHeader>

              {selected.thumbnailUrl ? (
                <div className="overflow-hidden rounded-lg border border-border bg-background">
                  <img
                    src={selected.thumbnailUrl}
                    alt={selected.title}
                    className="max-h-72 w-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-border bg-background p-4">
                  <div className="flex items-center gap-3">
                    <AudioLines className="size-5 text-primary-soft" />
                    <span className="text-xs text-foreground">Audio preview ready</span>
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => playSimulatedVoice(selected.prompt ?? selected.title)}
                  >
                    <Play className="size-3.5" />
                    Play
                  </Button>
                </div>
              )}

              {selected.prompt && (
                <div className="rounded-lg border border-border bg-background p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Prompt / Script
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-foreground">{selected.prompt}</p>
                </div>
              )}

              <DialogFooter className="gap-2 sm:justify-between">
                <Button
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={() => {
                    deleteAsset(selected.id);
                    setSelected(null);
                    toast("Asset deleted");
                  }}
                >
                  <Trash2 className="size-4" />
                  Delete
                </Button>
                <Button onClick={() => toast("Download simulated")}>
                  <Download className="size-4" />
                  Download
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
