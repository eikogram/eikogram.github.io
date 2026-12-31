---
layout: ../../components/GuideLayout.astro
title: "Verifiable conversion receipts"
description: "A conversion can leave a deterministic, offline-verifiable record of the source and target bytes, the lossiness verdict and the loss entries — and an optional Ed25519 signature."
---

A conversion changes bytes. When a downstream reviewer asks which input produced an output, which version of the tool ran, and what the conversion dropped, a log line in a CI job is weak evidence. The `claricle` gem (0.3.10 and later) writes a receipt instead: a deterministic JSON document that records the source and target digests, the byte sizes, the lossiness verdict and the loss entries, with an optional caller-supplied timestamp and an optional Ed25519 signature. The receipt is verified offline by `claricle verify-receipt`.

The receipt is deliberately separate from conformance. It records what went in, what came out and what the conversion lost; it does not return a profile verdict. Conformance is the work of the [lenses](/guide/lenses/), and the two pieces of evidence sit side by side.

## Writing a receipt

Pass `--receipt FILE` to `claricle convert`:

```sh
$ claricle convert diagram.emf --to svg --output diagram.svg --receipt diagram.receipt.json
diagram.emf -> svg: ./diagram.svg (unknown)

$ claricle verify-receipt diagram.receipt.json --output diagram.svg
diagram.svg: valid
```

`convert` also accepts `--issued-at TIME` to record an ISO 8601 timestamp with an explicit UTC offset, and `--sign-key FILE` to sign the receipt. The receipt joins the same preflight and overwrite rules as the output and is written only after the conversion succeeds, so a failing conversion leaves neither output nor receipt behind.

The Ruby API offers the same options. `receipt: true` writes `<output>.receipt.json` beside the output; a String or Pathname writes to that path:

```ruby
conversion = Claricle.convert("diagram.emf", to: :svg, receipt: "diagram.receipt.json")
conversion = Claricle.convert("diagram.emf", to: :svg, receipt: true)  # diagram.svg.receipt.json
```

## What the receipt contains

The receipt is canonical JSON: keys in a fixed schema order, UTF-8, and no floating-point values. Its shape is:

```json
{
  "schema": "claricle.receipt",
  "schema_version": 1,
  "tool": {"name": "claricle", "version": "0.3.12"},
  "source": {"format": "emf", "sha256": "...", "byte_size": 364, "path": "diagram.emf"},
  "target": {"format": "svg", "sha256": "...", "byte_size": 446},
  "lossiness": "unknown",
  "loss": []
}
```

`source.path` is the source file's basename only, and it is omitted when the caller did not give one. `source.sha256`, `source.byte_size`, `target.sha256` and `target.byte_size` are always present. `lossiness` is `lossless`, `lossy` or `unknown`, and `loss` is always a list in `Models::Conversion#loss` order, each entry carrying its `code` and its optional `detail`.

Two fields are conditional. `issued_at` appears only when `--issued-at` (or `issued_at:`) supplies an ISO 8601 timestamp with a UTC offset; a bare local timestamp is refused because its meaning would depend on the machine's time zone. `signature` appears only on a signed receipt. Nothing else in the deterministic fields reads the clock, so the same input and options produce byte-identical receipts.

## Verifying offline

`claricle verify-receipt RECEIPT --output FILE` checks the receipt's schema and version, recomputes the output's SHA-256 digest and byte size, and confirms that the output bytes detect as the target format (QR's canonical bytes are a PNG and are accepted as such). It exits `0` when everything matches, `1` when anything does not — including malformed receipt JSON — and `2` for a bad invocation such as a missing `--output FILE` or a missing file. Failures are printed on stderr, one `claricle:` line per reason.

The same check in Ruby returns a `Claricle::Receipt::Verification` with `valid?`, `errors` (a frozen list of reasons) and the parsed `receipt` (nil when the JSON or schema did not validate):

```ruby
result = Claricle::Receipt.verify(
  File.read("diagram.receipt.json"), File.binread("diagram.svg")
)
result.valid?  # => true
result.errors  # => []
```

`Claricle::Receipt.build(...)` constructs a receipt from source and target bytes and metadata, and `receipt.to_json` serializes it to canonical JSON.

## Signing with Ed25519

A receipt can be signed with Ed25519 using the OpenSSL that ships with Ruby. No gem dependency is added, and unsigned receipts never load OpenSSL. `receipt.sign(key)` or `--sign-key KEYFILE` adds a `signature` object with `alg` `ed25519` and the base64 signature value over the canonical bytes of the unsigned receipt. Signing is deterministic: the same key and receipt produce the same signature bytes.

Pass the matching public key to verify the signature: `Claricle::Receipt.verify(..., verify_key: key)` or `claricle verify-receipt --verify-key KEYFILE`. A signed receipt without a verification key, or a verification key against an unsigned receipt, is a failure.

## In a pipeline

A validation-and-conversion step for generated or legacy artwork can use one sequence:

1. `claricle conform draft.svg --profile base --json` reports diagnostics-v1-shaped issues; an issue may carry a `remediation` hint naming a safe deterministic fix.
2. `claricle repair draft.svg --output draft.fixed.svg --json` applies only safe deterministic repairs, re-validates, and writes the output only when no errors remain.
3. `claricle convert draft.fixed.svg --to pdf --output draft.pdf --receipt draft.receipt.json` converts and writes the receipt after success.
4. `claricle verify-receipt draft.receipt.json --output draft.pdf` checks the receipt offline; sign and verify with `--sign-key`/`--verify-key` when the record must be attributable.

The [document pipeline example](/guide/document-pipeline/) applies the same idea to one EMF figure with its published outputs and conformance receipt; the [trust page](/trust/#verifiable-receipts) records the auditability boundary and the [CLI quickstart](/developers/cli/) lists the options.

## Boundary

A conversion receipt identifies bytes and records lossiness and losses. It is not a conformance certificate and does not validate the surrounding document. Keep the receipt and the lens report together: the receipt proves which source produced which target under which version, and the lens states the conformance verdict for the profile it ran.
