# frozen_string_literal: true

require 'benchmark'
require 'digest'
require 'etc'
require 'fileutils'
require 'open3'
require 'tmpdir'
require 'yaml'
require_relative 'corpus'

# Collect all inputs before timing any of the registered converters.
module Bench
  class Error < StandardError; end

  ROOT = File.expand_path('..', __dir__)
  @adapters = {}

  def self.register(adapter)
    raise Error, "duplicate adapter: #{adapter.name}" if @adapters.key?(adapter.name)

    @adapters[adapter.name] = adapter
  end

  def self.adapters_for(names)
    raise Error, 'no adapters registered' if @adapters.empty?
    return @adapters.values if names.empty?

    names.uniq.map { |name| @adapters.fetch(name) { raise Error, "unknown adapter: #{name}" } }
  end

  def self.run(names: [], runs: 3, manifest: File.join(ROOT, 'corpora.yml'))
    raise Error, 'runs must be a positive integer' unless runs.is_a?(Integer) && runs.positive?

    adapters = adapters_for(names)
    Dir.mktmpdir('bench-') do |dir|
      corpora = Corpus.load(manifest, dir)
      environment = Environment.capture(adapters, corpora)
      pairs = adapters.product(corpora.flat_map(&:inputs))
      results = pairs.map { |adapter, input| measure(adapter, input, runs, dir) }
      { schema_version: 1, environment: environment, runs: runs, results: results }
    end
  end

  def self.measure(adapter, input, runs, dir)
    samples = Array.new(runs) { sample(adapter, input.fetch(:source), dir) }
    {
      adapter: adapter.name, input: input.except(:source), samples: samples,
      byte_stable: samples.map { |s| s[:output_sha256] }.uniq.one?
    }
  end

  def self.sample(adapter, source, dir)
    Dir.mktmpdir('run-', dir) do |work|
      output = File.join(work, 'output')
      elapsed = Benchmark.realtime { adapter.convert(source, output) }
      raise Error, "#{adapter.name} produced no output" unless File.file?(output)

      { wall_ms: elapsed * 1000, output_sha256: Digest::SHA256.file(output).hexdigest }
    end
  end

  # Probe each tool once, outside the timed conversions.
  module Environment
    module_function

    def capture(adapters, corpora)
      host = Etc.uname
      {
        cpu: cpu_model(host), cores: Etc.nprocessors,
        os: host.values_at(:sysname, :release, :machine).join(' '),
        ruby: RUBY_DESCRIPTION, rust: version('rustc', '--version'),
        tools: adapters.to_h { |adapter| [adapter.name, version(*adapter.version_command)] },
        harness_commit: Bench.git(ROOT, 'rev-parse', 'HEAD').strip,
        corpora: corpora.to_h { |c| [c.name, { repo: c.repo, commit: c.commit }] }
      }
    end

    def cpu_model(host)
      if File.readable?('/proc/cpuinfo')
        model = File.read('/proc/cpuinfo')[/^model name\s*:\s*(.+)$/, 1]
      elsif host[:sysname] == 'Darwin'
        model = command('sysctl', '-n', 'machdep.cpu.brand_string') ||
                command('system_profiler', 'SPHardwareDataType')&.[](/(?:Chip|Processor Name): (.+)$/, 1)
      end
      model || host[:machine]
    end

    def version(*args)
      command(*args) || 'unavailable'
    end

    def command(*args)
      output, status = Open3.capture2e(*args)
      output.strip if status.success? && !output.strip.empty?
    rescue Errno::ENOENT
      nil
    end
  end

  def self.git(root, *args)
    output, error, status = Open3.capture3('git', '-C', root, *args, binmode: true)
    raise Error, error.strip unless status.success?

    output
  end
end
