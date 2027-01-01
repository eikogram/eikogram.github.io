/**
 * The site navigation and information architecture.
 *
 * The header and footer read their links from here, so the navigation, the
 * route list and the tests share one source. Every internal href named in
 * this module must resolve to a built page; `test/ia.spec.ts` checks that
 * against the build output.
 */

import { GUIDE_FOOTER_LINKS } from './guides';

export interface NavLink {
  href: string;
  label: string;
  /** True for links leaving the site (GitHub, sibling sites). */
  external?: boolean;
}

export const PRIMARY_NAV: NavLink[] = [
  { href: '/formats/', label: 'Formats' },
  { href: '/solutions/', label: 'Solutions' },
  { href: '/developers/', label: 'Developers' },
  { href: '/trust/', label: 'Trust' },
  { href: '/compare/', label: 'Compare' },
  { href: '/benchmarks/', label: 'Benchmarks' },
  { href: '/roadmap/', label: 'Roadmap' },
  { href: '/community/', label: 'Community' },
  { href: '/guide/', label: 'Guide' },
  { href: '/projects/', label: 'Projects' },
];

export interface FooterGroup {
  title: string;
  links: NavLink[];
}

export const FOOTER_GROUPS: FooterGroup[] = [
  {
    title: 'Explore',
    links: [
      { href: '/formats/', label: 'Formats' },
      { href: '/solutions/', label: 'Solutions' },
      { href: '/developers/', label: 'Developers' },
      { href: '/trust/', label: 'Trust' },
      { href: '/compare/', label: 'Compare' },
      { href: '/roadmap/', label: 'Roadmap' },
      { href: '/community/', label: 'Community' },
    ],
  },
  {
    title: 'Documentation',
    links: [
      { href: '/guide/', label: 'Guide' },
      { href: '/guide/getting-started/', label: 'Getting started' },
      { href: '/guide/conversion-receipts/', label: 'Conversion receipts' },
      { href: '/trust/security/', label: 'Security FAQ' },
      { href: '/developers/loss-report/', label: 'LossReport' },
      { href: '/developers/mcp/', label: 'MCP server' },
      { href: '/measurements/', label: 'Measurements' },
      { href: '/benchmarks/', label: 'Benchmarks' },
      { href: '/receipts/', label: 'Receipts' },
      { href: '/projects/', label: 'Projects' },
    ],
  },
  {
    title: 'Guides and migration',
    links: GUIDE_FOOTER_LINKS,
  },
  {
    title: 'Project',
    links: [
      { href: '/about/', label: 'About' },
      { href: '/blog/', label: 'Blog' },
      { href: '/privacy/', label: 'Privacy' },
      { href: '/terms/', label: 'Terms' },
      {
        href: 'https://github.com/eikogram',
        label: 'eikogram on GitHub',
        external: true,
      },
      {
        href: 'https://github.com/claricle',
        label: 'claricle suite',
        external: true,
      },
      {
        href: 'https://www.eikopixel.org/',
        label: 'eikopixel.org',
        external: true,
      },
      {
        href: 'https://www.eikomatrix.org/',
        label: 'eikomatrix.org',
        external: true,
      },
      {
        href: 'https://www.eikobar.org/',
        label: 'eikobar.org',
        external: true,
      },
      {
        href: 'https://github.com/eikobar',
        label: 'eikobar on GitHub',
        external: true,
      },
    ],
  },
];

const withTrailingSlash = (path: string): string =>
  path.endsWith('/') ? path : `${path}/`;

/**
 * Whether `href` is the section of the current path. A section is active for
 * its own page and for every page beneath it, so `/formats/svg/` marks
 * Format as the current section.
 */
export const isActivePath = (path: string, href: string): boolean => {
  if (href === '/') return withTrailingSlash(path) === '/';
  return withTrailingSlash(path).startsWith(withTrailingSlash(href));
};
