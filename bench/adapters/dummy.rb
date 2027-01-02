# frozen_string_literal: true

require 'fileutils'
require 'rbconfig'

# Copy bytes unchanged to exercise the harness without a converter installed.
class Dummy
  def name
    'dummy'
  end

  def version_command
    [RbConfig.ruby, '--version']
  end

  def convert(input, output)
    FileUtils.copy_file(input, output)
  end
end

Bench.register(Dummy.new)
