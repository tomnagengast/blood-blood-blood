# Blood Tree-sitter parser

`bloodtree` uses the [Blood 0.0.28 grammar](https://github.com/anomalyco/blood/tree/c3b7430d145ebedb7248e0b92a86780d14c8c211/editors/tree-sitter) and [Blood Tree-sitter runtime](https://github.com/anomalyco/blood/tree/c3b7430d145ebedb7248e0b92a86780d14c8c211/pkg/tree_sitter). The bundled `blood.bstb` contains the generated ABI 15 tables. The scanner in `overlay/blood_scan.blood` ports the grammar's external tokens to Blood. Both are derived from Anomaly's [MIT-licensed sources](LICENSE).

Run `sh parser/prepare.sh` from the repository root after fetching the pinned dependencies. It copies the runtime to `.build/tree_sitter`, registers the scanner and exposes the existing query cursor's preorder traversal. `blood test parser` exercises the grammar's corpus and checks offsets after an edit.

Load the table once with `bloodtree.load`, call `parse` for each opened document and `update` with its next text. The runtime applies a single edit spanning all changed bytes and reuses untouched subtrees. `nodes` returns visible nodes in preorder, with half-open UTF-8 byte ranges, the enclosing node's index, and the grammar field when present.

## Regenerate the table

From a fresh checkout of the pinned dependencies, use Tree-sitter CLI 0.25.10 for this optional maintainer step.

```sh
git -C .build/blood sparse-checkout add editors/tree-sitter
mkdir -p .build/grammar
cp -R .build/blood/editors/tree-sitter/. .build/grammar/
(cd .build/grammar && tree-sitter generate && tree-sitter test)
blood run parser/extract.blood
blood test parser
```

The extractor checks the generated source digest before decoding its tables and lexer transitions. When changing grammar or generator versions, review the external token order, character ranges and generated table format before updating that digest.
