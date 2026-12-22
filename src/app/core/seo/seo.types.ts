export type SeoRobots = 'index,follow' | 'noindex,nofollow' | 'noindex,follow';

/** Keys under `seo.profiles.*` in i18n. */
export type SeoProfileId =
  | 'landing'
  | 'storeCatalog'
  | 'recipesSearch'
  | 'traceLookup'
  | 'console';

export interface SeoRouteData {
  profile?: SeoProfileId;
  robots?: SeoRobots;
  /** Inject JSON-LD preset for this page (`landing` = Organization + WebSite + Product). */
  structuredData?: 'landing';
}

export interface SeoPageInput {
  title: string;
  description: string;
  keywords?: string;
  path?: string;
  imageUrl?: string;
  robots?: SeoRobots;
  type?: 'website' | 'article' | 'product';
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
}