# frozen_string_literal: true

# Run from this directory with eikogram-svg's lib directory on RUBYLIB.
require 'eikogram/svg'

Eikogram::Svg::Svg.new(<<~SVG).to_emf.write('figure.emf')
  <svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120">
    <rect x="10" y="10" width="220" height="100" fill="white" stroke="black"/>
    <rect x="30" y="35" width="60" height="50" fill="#2563eb"/>
    <path d="M 90 60 L 150 60" fill="none" stroke="black" stroke-width="2"/>
    <path d="M 140 50 L 150 60 L 140 70" fill="none" stroke="black" stroke-width="2"/>
    <circle cx="180" cy="60" r="25" fill="#16a34a"/>
  </svg>
SVG
