#!/bin/sh
set -eu

PROJECT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
BUILD_DIR="$PROJECT_DIR/build"

if ! command -v magick >/dev/null 2>&1; then
  printf 'Erro: ImageMagick (magick) é necessário para gerar os ícones PNG.\n' >&2
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  printf 'Erro: Python 3 é necessário para criar o pacote ZIP.\n' >&2
  exit 1
fi

mkdir -p "$BUILD_DIR"
cp "$PROJECT_DIR/manifest.json" "$PROJECT_DIR/content.js" "$PROJECT_DIR/background.js" "$BUILD_DIR/"
mkdir -p "$BUILD_DIR/icons"

for size in 16 48 128; do
  magick -background none "$PROJECT_DIR/assets/icon.svg" \
    -resize "${size}x${size}" "$BUILD_DIR/icons/icon-${size}.png"
done

python3 - "$BUILD_DIR" <<'PY'
from pathlib import Path
import sys
from zipfile import ZIP_DEFLATED, ZipFile

build_dir = Path(sys.argv[1])
files = [
    build_dir / "manifest.json",
    build_dir / "content.js",
    build_dir / "background.js",
    *sorted((build_dir / "icons").glob("*.png")),
]

with ZipFile(build_dir / "PTBlocker.zip", "w", ZIP_DEFLATED) as archive:
    for path in files:
        archive.write(path, path.relative_to(build_dir))
PY

printf 'Build concluído: %s\nPacote ZIP: %s/PTBlocker.zip\n' "$BUILD_DIR" "$BUILD_DIR"
