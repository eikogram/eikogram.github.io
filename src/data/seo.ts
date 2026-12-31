/**
 * Structured-data helpers for the pages of the information architecture.
 *
 * BaseLayout always emits the Organization block. Pages pass the page-level
 * WebPage (or CollectionPage) and breadcrumb blocks built here so the
 * JSON-LD and the visible heading agree.
 */

export const SITE_ORIGIN = 'https://www.eikogram.org';

export const absoluteUrl = (path: string): string => new URL(path, `${SITE_ORIGIN}/`).toString();

export interface WebPageLdInput {
  path: string;
  name: string;
  description: string;
  type?: 'WebPage' | 'CollectionPage' | 'TechArticle';
}

export const webPageLd = ({
  path,
  name,
  description,
  type = 'WebPage',
}: WebPageLdInput): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': type,
  name,
  description,
  url: absoluteUrl(path),
  isPartOf: {
    '@type': 'WebSite',
    name: 'eikogram',
    url: `${SITE_ORIGIN}/`,
  },
});

export interface Crumb {
  name: string;
  path: string;
}

export const breadcrumbLd = (crumbs: Crumb[]): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.name,
    item: absoluteUrl(crumb.path),
  })),
});
