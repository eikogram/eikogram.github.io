# frozen_string_literal: true

require 'json'
require 'json_schemer'
require_relative '../lib/bench'
require_relative '../adapters/dummy'

# Exercise the bundled pins and the current Git checkout without modifying either.
module BenchFixtures
  def manifest
    YAML.safe_load_file(File.join(Bench::ROOT, 'corpora.yml'))
  end

  def head
    Bench.git(Bench::ROOT, 'rev-parse', 'HEAD').strip
  end

  def dummy
    Bench.adapters_for(['dummy']).first
  end

  def run_with(entries)
    Dir.mktmpdir do |dir|
      path = File.join(dir, 'corpora.yml')
      File.write(path, entries.to_yaml)
      Bench.run(names: ['dummy'], manifest: path)
    end
  end

  def cli_report(*args)
    Dir.mktmpdir do |dir|
      output, status = Open3.capture2e(File.join(Bench::ROOT, 'bin/bench'), *args, chdir: dir)
      expect(status).to be_success, output
      JSON.parse(File.read(File.join(dir, 'results.json')))
    end
  end
end

RSpec.describe Bench::Corpus do
  include BenchFixtures

  let(:pins) do
    checkout = Bench.git(Bench::ROOT, 'rev-parse', '--show-toplevel').strip
    files = manifest.fetch('figure').fetch('files').keys.to_h do |path|
      [path, Digest::SHA256.file(File.join(checkout, path)).hexdigest]
    end
    { 'repo' => 'eikogram/eikogram.github.io', 'checkout' => checkout, 'commit' => head, 'files' => files }
  end

  it 'rejects a different HEAD even when all file hashes match' do
    pins['commit'] = '0' * 40
    expect(dummy).not_to receive(:convert)
    expect { run_with('local' => pins) }.to raise_error(Bench::Error, /expected commit .*got #{head}/)
  end

  it 'checks the last file of every corpus before invoking any converter' do
    files = pins.fetch('files')
    files[files.keys.last] = '0' * 64
    expect(dummy).not_to receive(:convert)
    expect { run_with(manifest.merge('local' => pins)) }.to raise_error(Bench::Error, %r{local/.*SHA-256})
  end

  it 'refuses paths outside the checkout' do
    pins['files'] = { '../other' => '0' * 64 }
    expect { run_with('local' => pins) }.to raise_error(Bench::Error, /invalid input path/)
  end
end

RSpec.describe Bench do
  include BenchFixtures

  it 'compares every run even if the first and last bytes agree' do
    bytes = %w[a b a].cycle
    allow(dummy).to receive(:convert) { |_input, output| File.binwrite(output, bytes.next) }
    report = described_class.run(names: ['dummy'], runs: 3)
    report[:results].each do |result|
      hashes = result[:samples].map { |sample| sample[:output_sha256] }
      expect(hashes).to eq(%w[a b a].map { |s| Digest::SHA256.hexdigest(s) })
      expect(result[:byte_stable]).to be(false)
    end
  end

  it 'rejects an empty run' do
    expect { described_class.run(runs: 0) }.to raise_error(Bench::Error, /positive integer/)
  end

  it 'does not reuse output from an earlier conversion' do
    allow(dummy).to receive(:convert).and_invoke(->(input, output) { FileUtils.copy_file(input, output) },
                                                 ->(_input, _output) {})
    expect { described_class.run }.to raise_error(Bench::Error, /produced no output/)
  end
end

RSpec.describe 'bin/bench' do
  include BenchFixtures

  it 'writes schema 1, the measured environment and one stable row per input from the CLI' do
    report = cli_report('--adapter', 'dummy', '--runs', '2')
    schema = JSONSchemer.schema(JSON.parse(File.read(File.join(Bench::ROOT, 'results.schema.json'))))
    expect(schema.validate(report).to_a).to be_empty
    expect(report.fetch('schema_version')).to eq(1)
    expect(report.fetch('runs')).to eq(2)
    environment = report.fetch('environment')
    expect(environment.fetch('harness_commit')).to eq(head)
    expect(environment.fetch('tools').fetch('dummy')).to include(RUBY_VERSION)
    expect(environment.fetch('corpora')).to eq(manifest.transform_values { |c| c.slice('repo', 'commit') })

    files = manifest.fetch('figure').fetch('files')
    expect(report.fetch('results').map { |row| row.dig('input', 'path') }).to match_array(files.keys)
    report.fetch('results').each do |row|
      input = row.fetch('input')
      hash = files.fetch(input.fetch('path'))
      expect(input).to include('corpus' => 'figure', 'sha256' => hash)
      expect(row).to include('adapter' => 'dummy', 'byte_stable' => true)
      expect(row.fetch('samples').size).to eq(2)
      expect(row.fetch('samples')).to all(include('output_sha256' => hash))
    end
  end
end
