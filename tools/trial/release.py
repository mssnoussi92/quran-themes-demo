"""List or download the files of a release of this repository, through `gh` (signed in): the same command for a
public release (`voice-test-latest`, `page-<doc>`), for a draft only the owner sees (`<files>-candidate`), in a cloud
session and on the owner's computer, and whether the repository is public or private.

    python3 tools/trial/release.py <release>                                   # its files, with their sizes
    python3 tools/trial/release.py <release> --out <dir> '<pattern>' [...]     # download those that match (fnmatch)

    python3 tools/trial/release.py voice-test-latest --out content/trial/takes 'D-trial-hasud.flac'
    python3 tools/trial/release.py nas-candidate --out video/out/nas/ci-3 'nas-short-2-*' 'sheets/*'

<release> is its tag (`nas-candidate`: a draft keeps the tag it was made with, even though its page says
« untagged-… »). A file already there with the same size is not downloaded again. Nothing here writes to GitHub.
"""
from __future__ import annotations

import argparse
import fnmatch
import json
import subprocess
import sys
from pathlib import Path


def repo_of(root: Path) -> str:
    """owner/name of `origin`, whatever the form of its address (https, ssh, a proxy's path)."""
    url = subprocess.run(["git", "-C", str(root), "remote", "get-url", "origin"],
                         capture_output=True, text=True, check=True).stdout.strip()
    parts = url.removesuffix(".git").replace(":", "/").split("/")
    return "/".join(parts[-2:])


def gh(*args: str) -> bytes:
    done = subprocess.run(["gh", "api", *args], capture_output=True)
    if done.returncode:
        sys.exit(f"error: gh api {' '.join(args)}: {done.stderr.decode(errors='replace').strip()[:300]}")
    return done.stdout


def find(repo: str, tag: str) -> dict:
    """The release with this tag, drafts included (`releases/tags/<tag>` does not see a draft)."""
    for page in range(1, 20):
        releases = json.loads(gh(f"repos/{repo}/releases?per_page=100&page={page}"))
        for release in releases:
            if release["tag_name"] == tag:
                return release
        if len(releases) < 100:
            break
    sys.exit(f"error: no release « {tag} » in {repo}")


def wanted(assets: list[dict], patterns: list[str]) -> tuple[list[dict], list[str]]:
    """The files that match one pattern at least, in the release's order, and the patterns that match nothing."""
    chosen = [a for a in assets if any(fnmatch.fnmatchcase(a["name"], p) for p in patterns)]
    unmatched = [p for p in patterns if not any(fnmatch.fnmatchcase(a["name"], p) for a in assets)]
    return chosen, unmatched


def parse(argv: list[str] | None = None) -> argparse.Namespace:
    """The patterns may follow --out, as every example writes them: parse_args() would take them for unknown
    arguments (a positional with nargs="*" is filled, empty, with the release), parse_intermixed_args() does not."""
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("release", help="the release's tag: voice-test-latest, page-<doc>, <files>-candidate")
    p.add_argument("patterns", nargs="*", help="names to download (fnmatch: 'D-trial-*.flac'); none: list the files")
    p.add_argument("--out", type=Path, default=Path("."))
    p.add_argument("--repo", help="owner/name (default: this repository's origin)")
    return p.parse_intermixed_args(argv)


def main() -> None:
    args = parse()

    repo = args.repo or repo_of(Path(__file__).resolve().parents[2])
    release = find(repo, args.release)
    assets = release["assets"]
    state = "draft" if release["draft"] else "public"
    if not args.patterns:
        print(f"{args.release} ({state}): {len(assets)} file(s), {sum(a['size'] for a in assets) / 2**20:.1f} MiB")
        for a in assets:
            print(f"  {a['size']:>11}  {a['updated_at']}  {a['name']}")
        return
    chosen, unmatched = wanted(assets, args.patterns)
    if unmatched:
        sys.exit(f"error: nothing in {args.release} is named {', '.join(unmatched)} (list its files: no pattern)")
    args.out.mkdir(parents=True, exist_ok=True)
    for a in chosen:
        target = args.out / a["name"]
        if target.is_file() and target.stat().st_size == a["size"]:
            print(f"kept   {target} (already there, same size)")
            continue
        data = gh("-H", "Accept: application/octet-stream", f"repos/{repo}/releases/assets/{a['id']}")
        if len(data) != a["size"]:
            sys.exit(f"error: {a['name']}: {len(data)} bytes received, {a['size']} expected; nothing written for it")
        target.write_bytes(data)
        print(f"wrote  {target} ({a['size'] / 2**20:.1f} MiB)")


if __name__ == "__main__":
    main()
