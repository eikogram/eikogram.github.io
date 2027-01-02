# Conversion benchmarks

Run `bin/bench` from the harness root. It runs all registered adapters
on every pinned file three times. The runner needs a Git checkout with
a HEAD commit and Ruby 3.1 or newer. It uses the Ruby standard library.
The smoke test works offline in a shallow checkout or a separate Git
repository containing just this directory.

```sh
bin/bench --adapter dummy
```

The dummy adapter copies the input unchanged. Use `--runs 5` to change
the sample count and repeat `--adapter NAME` to select multiple tools.
The command writes `results.json` in the working directory after the
whole suite succeeds. A pin failure exits nonzero before any conversion
and leaves an earlier report untouched.

## Inputs

Each key in `corpora.yml` names a corpus. Its `repo` identifies the
source, `commit` is the full Git commit ID, and `files` maps paths
relative to the repository root to lowercase SHA-256 digests.

Each entry selects exactly one source, relative to `corpora.yml`.
The included `snapshot: fixtures/figure` contains the two original files
at their upstream paths and a `REVISION` file recording the source commit.
The runner compares that revision to the manifest and verifies each file's
digest. The harness repository only supplies its own HEAD for the report.

For a live checkout, use `checkout: corpora/my-corpus` and place the Git
checkout there. The runner checks the checkout root and HEAD, then stages
the listed working files and verifies every digest. For both sources,
only listed inputs participate. Paths must stay inside the source
directory and cannot traverse symbolic links.

## Adapters

Add a Ruby file in `adapters/` that calls `Bench.register` with an object
like [Dummy](adapters/dummy.rb). It must expose a unique string `name`,
an argument array `version_command`, and `convert(input, output)`.
Treat the staged input as read-only. Write the result to the supplied
fresh output path and raise on conversion failure. The runner rejects
missing output. Adapter files load in filename order.

## Results, version 1

[results.schema.json](results.schema.json) defines the JSON structure.
`schema_version` is 1. The `environment` records the CPU model (machine
architecture if unavailable), logical core count, OS and architecture,
Ruby, Rust, versions of the selected tools, harness HEAD and repository
and commit for each corpus. A missing or unsuccessful version command
is reported as `unavailable`.

Each `results` row identifies its adapter, corpus, input path and verified
SHA-256. It contains exactly `runs` samples in execution order. Each
`wall_ms` measures elapsed time around `convert` on a monotonic clock,
excluding setup and output hashing. Each `output_sha256` covers the raw
output bytes. `byte_stable` is true when every sample has the same digest,
including when there is only one run.

The specs need the `rspec` and `json_schemer` gems. Run
`rspec spec/bench_spec.rb` from this directory.
