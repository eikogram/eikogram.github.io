#!/usr/bin/env ruby
# frozen_string_literal: true

# Benchmark driver for the claricle Ruby gem.
#
# Reads a JSON manifest from ARGV[0], loads claricle once, and for every case
# converts the input file the requested number of times, timing only the
# library calls (file read, conversion, and output write). Process startup and
# gem loading are reported separately as `require_ms` and excluded from the
# per-conversion samples.
#
# The manifest shape is:
#   { "cases": [ { "name": "...", "input": "/abs/in", "to": "svg",
#                  "out_dir": "/abs/out", "runs": 3 } ] }
#
# The driver writes one JSON document to stdout and nothing else.

require "json"
require "digest"
require "fileutils"

manifest = JSON.parse(File.read(ARGV.fetch(0)))

load_started = Process.clock_gettime(Process::CLOCK_MONOTONIC)
require "claricle"
require_ms = (Process.clock_gettime(Process::CLOCK_MONOTONIC) - load_started) * 1000.0

results = manifest.fetch("cases").map do |item|
  out_dir = item.fetch("out_dir")
  FileUtils.mkdir_p(out_dir)
  target = item.fetch("to").to_sym
  runs = []
  error = nil
  lossiness = nil
  source_format = nil
  target_format = nil
  output = nil

  item.fetch("runs").times do |i|
    out_path = File.join(out_dir, "run-#{i}.#{item.fetch('to')}")
    begin
      started = Process.clock_gettime(Process::CLOCK_MONOTONIC)
      image = Claricle::Image.from_path(item.fetch("input"))
      conversion = image.convert(to: target)
      bytes = conversion.content
      File.binwrite(out_path, bytes)
      elapsed_ms = (Process.clock_gettime(Process::CLOCK_MONOTONIC) - started) * 1000.0

      runs << {
        "ms" => elapsed_ms,
        "bytes" => bytes.bytesize,
        "sha256" => Digest::SHA256.hexdigest(bytes),
      }
      lossiness ||= conversion.lossiness
      source_format ||= conversion.source_format
      target_format ||= conversion.target_format
      output = out_path
    rescue StandardError => e
      error = "#{e.class}: #{e.message}"
      break
    end
  end

  {
    "name" => item.fetch("name"),
    "ok" => error.nil? && !runs.empty?,
    "error" => error,
    "runs" => runs,
    "lossiness" => lossiness,
    "source_format" => source_format,
    "target_format" => target_format,
    "output" => output,
  }
end

puts JSON.generate(
  {
    "version" => Claricle::VERSION,
    "native_available" => Claricle::Native.available?,
    "require_ms" => require_ms,
    "cases" => results,
  }
)
