#!/bin/sh
set -eu

# Blood libraries and editor assets are pinned together, independent of the user's compiler.
upstream=.build/blood
if [ ! -d "$upstream" ]; then
    git clone --depth 1 --filter=blob:none --sparse --branch v0.0.28 \
        https://github.com/anomalyco/blood.git "$upstream"
fi
test "$(git -C "$upstream" rev-parse HEAD)" = c3b7430d145ebedb7248e0b92a86780d14c8c211
if [ ! -e "$upstream/pkg/tree_sitter/package.blood" ] || [ ! -d "$upstream/editors/tree-sitter/test/corpus" ]; then
    git -C "$upstream" sparse-checkout set pkg editors/textmate editors/tree-sitter/test/corpus
fi
sh parser/prepare.sh

set -- "${1:-build}" host/ companion/ intelligence/ parser/ assistant/ core/
mode=$1
shift
blood check --offline "$@"
if [ "$mode" = test ] || [ "$mode" = package ]; then
    blood lint --frozen "$@"
    blood test --offline core/ parser/ assistant/ intelligence/
    if [ "$mode" = test ]; then exit 0; fi
fi

case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) target=darwin-arm64; export MACOSX_DEPLOYMENT_TARGET=15.0 ;;
    Linux-aarch64) target=linux-arm64 ;;
    Linux-x86_64) target=linux-x64 ;;
    *) echo 'Build on Apple Silicon or 64-bit Linux (ARM or x86).' >&2; exit 1 ;;
esac

export BLOOD_CPU=generic
mkdir -p dist/tempo/src
# Marketplace requires ASCII paths inside the VSIX. Restore the emoji when copying the sample.
cp examples/tempo/README.md examples/tempo/package.blood examples/tempo/workspace.blood dist/tempo/
cp examples/tempo/src/bench.blood examples/tempo/src/main.blood dist/tempo/src/
cp examples/tempo/src/tempo.🩸 dist/tempo/src/tempo.blood
cp "$upstream"/editors/textmate/blood.tmLanguage.json "$upstream"/editors/textmate/language-configuration.json dist/
cp "$upstream"/LICENSE "$upstream"/THIRD-PARTY-NOTICES.md "$upstream"/UNICODE-LICENSE.txt dist/
cp parser/LICENSE dist/TREE-SITTER-LICENSE.txt
cp parser/blood.bstb dist/
blood build --offline --release companion.main -o dist/companion
blood build --offline --release addon.install --emit staticlib -o .build/addon.a
case "$target" in
    darwin-*)
        /usr/bin/clang -bundle -Wl,-undefined,dynamic_lookup -Wl,-force_load,.build/addon.a -o dist/extension.node
        ;;
    linux-*)
        clang -shared -Wl,--whole-archive .build/addon.a -Wl,--no-whole-archive -lm -lpthread -ldl -latomic -o dist/extension.node
        ;;
esac
if [ "$mode" = package ]; then
    vsce package --target "$target" --githubBranch main --no-dependencies --skip-license
fi
