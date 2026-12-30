set -eu

upstream=.build/blood
if [ ! -d "$upstream" ]; then
  git clone --depth 1 --filter=blob:none --sparse --branch v0.0.28 \
    https://github.com/anomalyco/blood.git "$upstream"
fi
test "$(git -C "$upstream" rev-parse HEAD)" = c3b7430d145ebedb7248e0b92a86780d14c8c211

mkdir -p dist
git -C "$upstream" sparse-checkout set pkg editors/textmate editors/tree-sitter/test/corpus
sh parser/prepare.sh
for file in src/*.cjs; do node --check "$file"; done
cp "$upstream"/editors/textmate/blood.tmLanguage.json "$upstream"/editors/textmate/language-configuration.json dist/

blood check
blood build preview.highlight --emit cdylib --target wasm32-unknown-unknown -o dist/preview.wasm
cp "$upstream"/LICENSE "$upstream"/THIRD-PARTY-NOTICES.md "$upstream"/UNICODE-LICENSE.txt dist/
