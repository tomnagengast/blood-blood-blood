#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
src=.build/blood/pkg/tree_sitter
dest=.build/tree_sitter
mkdir -p "$dest"
cp "$src"/*.blood "$dest/"
cp parser/overlay/*.blood "$dest/"
patch -s -d "$dest" -p0 < parser/scanner.patch
