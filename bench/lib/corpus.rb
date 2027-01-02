# frozen_string_literal: true

module Bench
  # Stage verified inputs from a bundled snapshot or a local Git checkout.
  class Corpus
    attr_reader :name, :repo, :commit, :inputs

    def self.load(manifest, dir)
      entries = YAML.safe_load_file(manifest)
      raise Error, 'expected a nonempty corpus map' unless entries.is_a?(Hash) && !entries.empty?

      entries.map do |name, entry|
        raise Error, "invalid corpus: #{name}" unless name.is_a?(String) && !name.empty? && entry.is_a?(Hash)

        new(name, entry, File.dirname(manifest), Dir.mktmpdir('inputs-', dir))
      end
    end

    def initialize(name, entry, base, dir)
      @name = name
      @repo = entry['repo']
      @commit = entry['commit']
      files = entry['files']
      validate_pins(files)
      verify_source(entry, base)
      @inputs = files.map { |path, digest| stage(path, digest, dir) }
    end

    private

    def validate_pins(files)
      raise Error, "#{name}: missing repo" unless @repo.is_a?(String) && !@repo.empty?
      raise Error, "#{name}: invalid commit" unless @commit.is_a?(String) && @commit.match?(/\A[0-9a-f]{40}\z/)
      raise Error, "#{name}: missing files" unless files.is_a?(Hash) && !files.empty?
    end

    def verify_source(entry, base)
      sources = entry.keys & %w[checkout snapshot]
      raise Error, "#{name}: specify exactly one checkout or snapshot" unless sources.one?

      @root = File.realpath(entry.fetch(sources.first), base)
      actual = entry.key?('checkout') ? checkout_commit : File.read(source_file('REVISION')).strip
      raise Error, "#{name}: expected commit #{@commit}, got #{actual}" unless actual == @commit
    end

    def checkout_commit
      root = Bench.git(@root, 'rev-parse', '--show-toplevel').strip
      raise Error, "#{name}: expected checkout root #{@root}" unless File.identical?(root, @root)

      Bench.git(@root, 'rev-parse', 'HEAD').strip
    end

    def valid_path?(path)
      path.is_a?(String) && !path.empty? && (path.split('/', -1) & ['', '.', '..']).empty?
    end

    def stage(path, digest, dir)
      raise Error, "#{name}: invalid input path #{path.inspect}" unless valid_path?(path)

      source = File.join(dir, path)
      FileUtils.mkdir_p(File.dirname(source))
      FileUtils.copy_file(source_file(path), source)
      actual = Digest::SHA256.file(source).hexdigest
      raise Error, "#{name}/#{path}: expected SHA-256 #{digest}, got #{actual}" unless actual == digest

      { corpus: name, path: path, sha256: actual, source: source }
    end

    def source_file(path)
      file = File.join(@root, path)
      raise Error, "#{name}: invalid corpus file #{path}" unless File.file?(file) && File.realpath(file) == file

      file
    end
  end
end
