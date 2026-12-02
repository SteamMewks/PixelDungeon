#!/usr/bin/env python3
"""Build the offline, single-file PixelDungeon mobile test game."""

import argparse
import base64
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import struct
import sys
import tempfile
import zlib


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "pixel_morpg.html"
PNG_TOKEN = re.compile(r"\{\{PNG:([a-z0-9][a-z0-9-]*)\}\}")
CSS_URL = re.compile(r"""\burl\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)""", re.I)
NETWORK_API = re.compile(
    r"\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|Worker|SharedWorker|"
    r"importScripts|sendBeacon|import)\s*\(|(?m:^\s*(?:import|export)\s+[^;\n]*\bfrom\s*['\"])"
)

JS_RESOURCE_URL = re.compile(
    r"""(?:\.\s*(?:src|href|poster)\s*=(?!=)\s*|"""
    r"""\.setAttribute\(\s*['"](?:src|href|poster)['"]\s*,\s*)(['"`])([^'"`\r\n]*)\1"""
)


def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate manifest key: {key}")
        result[key] = value
    return result


def png_dimensions(data, path):
    if (len(data) < 33 or data[:16] != b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
            or zlib.crc32(data[12:29]) != int.from_bytes(data[29:33], "big")):
        raise ValueError(f"Invalid PNG header: {path}")
    return struct.unpack(">II", data[16:24])


def embed_pngs(html):
    manifest = json.loads(
        (ROOT / "src/assets.json").read_text(encoding="utf-8"),
        object_pairs_hook=unique_object,
    )
    if not isinstance(manifest, dict):
        raise ValueError("src/assets.json must be a JSON object")

    paths = set()
    data_urls = {}
    asset_root = (ROOT / "assets/pixel-art/png").resolve()
    for name, asset in manifest.items():
        if not PNG_TOKEN.fullmatch("{{PNG:" + name + "}}"):
            raise ValueError(f"Invalid PNG ID: {name}")
        if not isinstance(asset, dict) or set(asset) != {"path", "width", "height"}:
            raise ValueError(f"{name}: expected path, width and height")
        if not isinstance(asset["path"], str):
            raise ValueError(f"{name}: path must be a string")
        path = (ROOT / asset["path"]).resolve()
        if not path.is_relative_to(asset_root) or path.suffix.lower() != ".png":
            raise ValueError(f"{name}: expected a PNG under assets/pixel-art/png")
        if path in paths:
            raise ValueError(f"Duplicate PNG path: {asset['path']}")
        paths.add(path)

        expected = asset["width"], asset["height"]
        if any(type(dimension) is not int or dimension <= 0 for dimension in expected):
            raise ValueError(f"{name}: width and height must be positive integers")
        data = path.read_bytes()
        actual = png_dimensions(data, asset["path"])
        if actual != expected:
            raise ValueError(f"{name}: expected {expected[0]}x{expected[1]}, "
                             f"got {actual[0]}x{actual[1]}")
        data_urls[name] = "data:image/png;base64," + base64.b64encode(data).decode("ascii")

    references = set(PNG_TOKEN.findall(html))
    if missing := references - data_urls.keys():
        raise ValueError("Unregistered PNG IDs: " + ", ".join(sorted(missing)))
    if unused := data_urls.keys() - references:
        raise ValueError("Unused PNG registrations: " + ", ".join(sorted(unused)))
    html = PNG_TOKEN.sub(lambda match: data_urls[match[1]], html)
    if "{{PNG:" in html:
        raise ValueError("Malformed PNG placeholder")
    return html


def verify_css(css):
    for match in CSS_URL.finditer(css):
        url = next(value for value in match.groups() if value is not None).strip()
        if not url.startswith(("data:", "#")):
            raise ValueError(f"External CSS URL: {url}")
    if re.search(r"@import\b", css, re.I):
        raise ValueError("CSS @import must be inlined")


class OfflineHTMLParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.inline_tag = None

    def handle_starttag(self, tag, attrs):
        if tag in {"script", "style"}:
            self.inline_tag = tag
        for name, value in attrs:
            if tag == "meta" and name == "http-equiv" and (value or "").lower() == "refresh":
                raise ValueError("HTML meta refresh is not supported")
            if name in {"srcset", "imagesrcset", "srcdoc", "ping"}:
                raise ValueError(f"Unsupported resource attribute: <{tag} {name}>")
            if name in {"src", "href", "xlink:href", "poster", "data", "action",
                        "formaction", "background"}:
                if not (value or "").strip().startswith(("data:", "#")):
                    raise ValueError(f"External HTML resource: <{tag} {name}={value!r}>")
            if name == "style":
                verify_css(value or "")

    def handle_endtag(self, tag):
        if tag == self.inline_tag:
            self.inline_tag = None

    def handle_data(self, data):
        if self.inline_tag == "style":
            verify_css(data)
        if self.inline_tag == "script":
            if match := NETWORK_API.search(data):
                raise ValueError(f"Unsupported network or module reference: {match[0].strip()}")
            for match in JS_RESOURCE_URL.finditer(data):
                if not match[2].strip().startswith(("data:", "#")):
                    raise ValueError(f"External JavaScript resource: {match[2]}")


def weapon_grid(match):
    name = match[1]
    source = ROOT / "assets/pixel-art/source" / f"weapon-{name}-master.json"
    data = json.loads(source.read_text(encoding="utf-8"))
    width, height = data["canvas"]
    rows = data["hitRows"]
    visible = data["frames"][0]["rows"]
    if len(rows) != height or any(len(row) != width for row in rows):
        raise ValueError(f"{name}: invalid blade mask dimensions")
    rects = []
    previous = {}
    for y, row in enumerate(rows):
        if set(row) - {".", "#"} or any(cell == "#" and visible[y][x] == "." for x, cell in enumerate(row)):
            raise ValueError(f"{name}: invalid blade mask pixels")
        current = {}
        for run in re.finditer(r"#+", row):
            span = run.span()
            rect = previous.get(span)
            if rect is None:
                rect = [span[0], y, span[1], y + 1]
                rects.append(rect)
            else:
                rect[3] = y + 1
            current[span] = rect
        previous = current
    if not rects:
        raise ValueError(f"{name}: empty blade mask")
    return json.dumps({"pivot": data["pivot"], "rects": rects}, separators=(",", ":"))


def grip_pivot(match):
    name = match[1]
    data = json.loads((ROOT / "assets/pixel-art/source" / f"weapon-{name}-grip.json").read_text())
    pivot = data["pivot"]
    if len(pivot) != 2 or any(type(n) is not int or not 0 <= n < size
                              for n, size in zip(pivot, data["canvas"])):
        raise ValueError(f"{name}: invalid grip pivot")
    return json.dumps(pivot)


def build():
    html = (ROOT / "src/index.html").read_text(encoding="utf-8")
    for marker, filename, tag in (
        ("{{GAME_CSS}}", "game.css", "style"),
        ("{{GAME_JS}}", "game.js", "script"),
    ):
        if html.count(marker) != 1 or f"<{tag}>\n{marker}  </{tag}>" not in html:
            raise ValueError(f"Expected exactly one {marker} inside <{tag}> in src/index.html")
        contents = (ROOT / "src" / filename).read_text(encoding="utf-8")
        if re.search(rf"</{tag}\b", contents, re.I):
            raise ValueError(f"Unexpected closing </{tag}> in src/{filename}")
        html = html.replace(marker, contents, 1)

    html = re.sub(r"\{\{BLADE:([a-z]+)\}\}", weapon_grid, html)
    html = re.sub(r"\{\{GRIP:([a-z]+)\}\}", grip_pivot, html)
    html = embed_pngs(html)
    parser = OfflineHTMLParser()
    parser.feed(html)
    parser.close()
    return html.encode("utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true",
                        help="Check that the generated HTML is up to date without writing it")
    args = parser.parse_args()
    try:
        data = build()
        if args.check:
            if OUTPUT.read_bytes() != data:
                raise ValueError("pixel_morpg.html is out of date; rerun without --check")
            print("pixel_morpg.html is up to date")
        else:
            # Write on the same filesystem and replace only after validation and a full write.
            with tempfile.NamedTemporaryFile(dir=OUTPUT.parent, delete=False) as temporary:
                path = Path(temporary.name)
                try:
                    temporary.write(data)
                    temporary.close()
                    path.replace(OUTPUT)
                finally:
                    path.unlink(missing_ok=True)
            print(f"Built pixel_morpg.html ({len(data)} bytes)")
    except (OSError, ValueError) as error:
        print(f"Build failed: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
