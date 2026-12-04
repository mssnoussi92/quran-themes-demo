#!/usr/bin/env python3
"""Paint the sets of a pilot with FLUX.1-schnell on a CPU (content/sets/<name>.yaml; docs/scripts/bonhomme.md).

The engine is stable-diffusion.cpp (MIT), built from the source vendored by the PyPI package
stable-diffusion-cpp-python (pinned, sha256 checked); the models come from Hugging Face (sha256 checked). Each set is
painted once per style of the file, with its own seed: a pair of sets that share a seed and a place keeps the same
layout under another light. Nothing here is a person: the figures are drawn by us over the set.

A set that must be the very same place under another light (a room in the morning, at night) is not painted twice: the
same layout is not the same furniture. It names the other set and a grade of the file (`grade: { of, as }`, `grades`),
and `--grade` makes its picture from the other's with ffmpeg, in the directory the video reads. No file uses it today
(2026-12-03): the room it was made for is drawn (video/src/trial/Takhayyal.tsx, ROOMS); tests/test_sets.py keeps it true.

Usage (the workflow `sets` runs these; in a session they take 15 to 20 minutes an image on 4 cores):
  python3 tools/trial/sets.py bonhomme --matrix [ids...]           # the set ids, as JSON, for a job matrix
  python3 tools/trial/sets.py bonhomme --engine DIR                # download, check and build sd-cli into DIR
  python3 tools/trial/sets.py bonhomme --models DIR                # download and check the models into DIR
  python3 tools/trial/sets.py bonhomme --paint ID --sd SD_CLI --models DIR --out DIR [--styles photo paint]
  python3 tools/trial/sets.py <name> --grade video/public/<name>          # the graded sets, from the pictures there
"""
from __future__ import annotations

import argparse
import hashlib
import json
import pathlib
import subprocess
import sys
import tarfile
import time
import urllib.request

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[2]


def load(name: str) -> dict:
    """content/sets/<name>.yaml, or the file itself when a path to a .yaml is given (a test, a file tried apart)."""
    path = pathlib.Path(name) if name.endswith(".yaml") else ROOT / "content" / "sets" / f"{name}.yaml"
    if not path.exists():
        sys.exit(f"error: {path} does not exist")
    return yaml.safe_load(path.read_text(encoding="utf-8"))


def sha256(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def fetch(url: str, dest: pathlib.Path, digest: str) -> None:
    if dest.exists() and sha256(dest) == digest:
        print(f"ok      {dest.name}")
        return
    print(f"get     {url}", flush=True)
    subprocess.run(["curl", "-sSfL", "--retry", "5", "--retry-all-errors", "-o", str(dest), url], check=True)
    got = sha256(dest)
    if got != digest:
        dest.unlink()
        sys.exit(f"error: {dest.name}: sha256 {got}, expected {digest}")
    print(f"checked {dest.name}")


def prompt(cfg: dict, s: dict, style: str) -> str:
    """The look, the set, then what is said after every set; a set whose frame is not the others' (a sky, with no
    ground to keep free) says its own `always`."""
    return f"{cfg['styles'][style]}, {s['prompt']}, {s.get('always', cfg['always'])}"


def painted(cfg: dict) -> list[str]:
    """The sets FLUX paints: every one but those made from another's picture (`grade`)."""
    return [s["id"] for s in cfg["sets"] if "grade" not in s]


def grade(cfg: dict, where: pathlib.Path) -> int:
    """<id><suffix>-<style>.jpg of each graded set, from the picture of the set it names; a missing picture is said and skipped."""
    made = 0
    for s in cfg["sets"]:
        if "grade" not in s:
            continue
        for style in cfg["styles"]:
            src = where / f"{s['grade']['of']}{cfg.get('suffix', '')}-{style}.jpg"
            out = where / f"{s['id']}{cfg.get('suffix', '')}-{style}.jpg"
            if not src.is_file():
                print(f"missing {src.name}: {out.name} waits for it")
                continue
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", cfg["grades"][s["grade"]["as"]],
                            "-frames:v", "1", "-update", "1", "-q:v", "2", str(out)], check=True)
            print(f"graded  {out.name} ({s['grade']['as']} of {src.name})")
            made += 1
    return made


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("name", help="content/sets/<name>.yaml, or the path of such a file")
    p.add_argument("--matrix", nargs="*", metavar="ID", help="print the set ids as JSON (all, or these)")
    p.add_argument("--engine", type=pathlib.Path, help="build sd-cli in this directory")
    p.add_argument("--models", type=pathlib.Path, help="the models' directory")
    p.add_argument("--paint", metavar="ID", help="paint this set")
    p.add_argument("--sd", type=pathlib.Path, help="the sd-cli binary")
    p.add_argument("--out", type=pathlib.Path, help="where the PNG files go")
    p.add_argument("--styles", nargs="+", help="only these styles")
    p.add_argument("--grade", type=pathlib.Path, metavar="DIR", help="make the graded sets from the pictures of this directory")
    p.add_argument("--threads", type=int, default=4)
    args = p.parse_args()
    cfg = load(args.name)
    ids = [s["id"] for s in cfg["sets"]]
    if len(set(ids)) != len(ids):
        sys.exit("error: two sets share an id")
    for s in cfg["sets"]:
        if ("grade" in s) == ("prompt" in s):
            sys.exit(f"error: {s['id']}: a prompt and a seed, or a grade of another set")
        if "grade" in s and (s["grade"]["of"] not in painted(cfg) or s["grade"]["as"] not in cfg.get("grades", {})):
            sys.exit(f"error: {s['id']}: its grade names a painted set (`of`) and a grade of `grades` (`as`)")

    if args.matrix is not None:
        unknown = [i for i in args.matrix if i not in ids]
        if unknown:
            sys.exit(f"error: no such set: {' '.join(unknown)}")
        graded = [i for i in args.matrix if i not in painted(cfg)]
        if graded:
            sys.exit(f"error: not painted, graded from another set (--grade): {' '.join(graded)}")
        print(json.dumps(args.matrix or painted(cfg)))
        return 0

    if args.grade:
        grade(cfg, args.grade)
        return 0

    if args.engine:
        eng = cfg["engine"]
        name, version = eng["package"].split("==")
        args.engine.mkdir(parents=True, exist_ok=True)
        # The source archive straight from PyPI: `pip download --no-binary` builds its build dependencies from source
        # too, and setuptools failed there on the runner (2026-11-30, « Cannot import packaging.licenses »).
        with urllib.request.urlopen(f"https://pypi.org/pypi/{name}/{version}/json", timeout=60) as r:
            files = [u for u in json.load(r)["urls"] if u["packagetype"] == "sdist"]
        if len(files) != 1:
            sys.exit(f"error: {eng['package']}: {len(files)} source archives on PyPI")
        sdist = args.engine / files[0]["filename"]
        fetch(files[0]["url"], sdist, eng["sha256"])
        with tarfile.open(sdist) as t:
            t.extractall(args.engine, filter="data")
        src = args.engine / sdist.name.removesuffix(".tar.gz") / "vendor" / "stable-diffusion.cpp"
        build = src / "build"
        # Native code for this machine: build where it runs (a runner's CPU differs from another's).
        subprocess.run(["cmake", "-S", str(src), "-B", str(build), "-DCMAKE_BUILD_TYPE=Release", "-DGGML_NATIVE=ON"],
                       check=True, stdout=subprocess.DEVNULL)
        # Only the command line: the server's web page needs a frontend build that fails offline.
        subprocess.run(["cmake", "--build", str(build), "--config", "Release", "--target", "sd-cli", "-j",
                        str(args.threads)], check=True, stdout=subprocess.DEVNULL)
        print(build / "bin" / "sd-cli")
        return 0

    if args.models and not args.paint:
        args.models.mkdir(parents=True, exist_ok=True)
        for key, m in cfg["models"].items():
            fetch(m["url"], args.models / f"{key}{pathlib.Path(m['url']).suffix}", m["sha256"])
        return 0

    if args.paint:
        if not (args.sd and args.models and args.out):
            sys.exit("error: --paint needs --sd, --models and --out")
        s = next((x for x in cfg["sets"] if x["id"] == args.paint), None)
        if s is None:
            sys.exit(f"error: no such set: {args.paint}")
        if "grade" in s:
            sys.exit(f"error: {args.paint} is not painted: it is {s['grade']['of']} under another light (--grade)")
        args.out.mkdir(parents=True, exist_ok=True)
        files = {k: args.models / f"{k}{pathlib.Path(m['url']).suffix}" for k, m in cfg["models"].items()}
        w, h = cfg["size"]
        for style in args.styles or list(cfg["styles"]):
            out = args.out / f"{s['id']}-{style}.png"
            text = prompt(cfg, s, style)
            t0 = time.time()
            subprocess.run([str(args.sd), "--diffusion-model", str(files["diffusion"]), "--vae", str(files["vae"]),
                            "--clip_l", str(files["clip_l"]), "--t5xxl", str(files["t5xxl"]), "--cfg-scale", "1.0",
                            "--sampling-method", "euler", "--steps", str(cfg["steps"]), "-W", str(w), "-H", str(h),
                            "--seed", str(s["seed"]), "-t", str(args.threads), "-p", text, "-o", str(out)],
                           check=True, stdout=subprocess.DEVNULL)
            took = round(time.time() - t0)
            (args.out / f"{s['id']}-{style}.json").write_text(json.dumps(
                {"set": s["id"], "style": style, "seed": s["seed"], "size": [w, h], "steps": cfg["steps"],
                 "prompt": text, "seconds": took}, ensure_ascii=False, indent=1) + "\n")
            print(f"painted {out.name} in {took} s", flush=True)
        return 0

    p.print_help()
    return 1


if __name__ == "__main__":
    sys.exit(main())
