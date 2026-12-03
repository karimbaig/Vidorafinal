"""Create a portable source ZIP with local copies of every hosted media asset.

Run inside the Lovable sandbox, where lovable-assets has scoped access.
The exported app requires no Lovable asset credentials at runtime.
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent.parent
EXCLUDED = {
    ".git", ".jj", "node_modules", "dist", "dist-ssr", ".output", ".tanstack",
    ".nitro", ".wrangler", ".lovable", ".oj-cache", ".env", ".dev.vars",
}


def include(path):
    return not any(part in EXCLUDED for part in path.parts) and not any(
        part.startswith(".env") or part.endswith((".log", ".tsbuildinfo"))
        for part in path.parts
    )


def export(output):
    with tempfile.TemporaryDirectory(prefix="vidora-export-", dir="/tmp") as temp:
        staged = Path(temp) / "vidora"
        staged.mkdir()
        for source in ROOT.rglob("*"):
            relative = source.relative_to(ROOT)
            if include(relative) and source.is_file() and not source.is_symlink():
                target = staged / relative
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, target)

        def localize(pointer):
            asset = json.loads(pointer.read_text())
            filename = Path(asset["original_filename"]).name
            relative_media = Path("media") / asset["asset_id"] / filename
            target = staged / "public" / relative_media
            target.parent.mkdir(parents=True, exist_ok=True)
            subprocess.run([
                "lovable-assets", "get", "--file", str(pointer), "--output", str(target),
            ], check=True, capture_output=True)
            if target.stat().st_size != asset["size"]:
                raise ValueError(f"Incomplete download: {pointer.name}")
            asset["url"] = "/" + relative_media.as_posix()
            (staged / pointer.relative_to(ROOT)).write_text(json.dumps(asset, indent=2) + "\n")
            return relative_media.as_posix()

        pointers = list((ROOT / "src").rglob("*.asset.json"))
        with ThreadPoolExecutor(max_workers=4) as pool:
            media = sorted(pool.map(localize, pointers))

        # Only browser-public configuration is exported, never private secrets.
        allowed = {"VITE_SUPABASE_URL", "VITE_SUPABASE_PUBLISHABLE_KEY", "VITE_SUPABASE_PROJECT_ID"}
        env_file = ROOT / ".env"
        public_config = []
        if env_file.exists():
            for line in env_file.read_text().splitlines():
                if line.partition("=")[0].strip() in allowed:
                    public_config.append(line)
        (staged / ".env.example").write_text("\n".join(public_config) + "\n")
        (staged / "MEDIA-MANIFEST.json").write_text(json.dumps(media, indent=2) + "\n")
        output.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as archive:
            for source in sorted(staged.rglob("*")):
                if source.is_file():
                    archive.write(source, Path("vidora") / source.relative_to(staged))
        print(f"Exported {len(media)} local media assets to {output.name}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    export(parser.parse_args().output.resolve())