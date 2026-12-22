export const environment = {
  production: false,
  /** Canonical origin for SEO (no trailing slash). */
  publicSiteUrl: 'http://localhost:4200',
  /** Google Analytics 4 measurement ID (empty = disabled). */
  googleAnalyticsMeasurementId: '',
  /** Same path as Nest `API_PREFIX`/`API_VERSION` (default `api/v0`). Use relative URL so `ng serve` proxy works. */
  apiBase: 'http://localhost:3000/api/v0',
  labelLogoUrl: '',
  /** Local Marea Alta logo when labelLogoUrl cannot be loaded. */
  labelLogoFallbackUrl: 'assets/images/brand/logos/marea-alta-blanco-vertical.png',
  introVideoUrl: '',
  /** Local intro video when introVideoUrl cannot be loaded. */
  introVideoFallbackUrl: 'assets/images/MareaAlta-INTRO.mp4',
  labelBrandName: 'MAREA ALTA',
  bitflowLogoUrl: 'assets/images/bitflow-logo.png',
  bitflowSiteUrl: 'https://bitflow.bid',
  contactEmail: 'info@bitflow.bid',
};
