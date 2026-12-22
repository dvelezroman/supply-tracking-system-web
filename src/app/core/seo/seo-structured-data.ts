import { environment } from '../../../environments/environment';

const site = () => environment.publicSiteUrl.replace(/\/$/, '');

export function landingStructuredData(params: {
  organizationName: string;
  organizationDescription: string;
  productName: string;
  productDescription: string;
  logoUrl: string;
  imageUrl: string;
}): Record<string, unknown>[] {
  const origin = site();
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: params.organizationName,
      url: origin,
      logo: params.logoUrl,
      image: params.imageUrl,
      description: params.organizationDescription,
      areaServed: { '@type': 'Country', name: 'Ecuador' },
      knowsAbout: [
        'Ecuadorian shrimp',
        'Premium shrimp',
        'Shrimp traceability',
        'Sustainable aquaculture',
        'El Oro Ecuador',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: params.organizationName,
      url: origin,
      inLanguage: ['es-EC', 'en'],
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${origin}/recetas?q={search_term_string}`,
        },
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: params.productName,
      description: params.productDescription,
      image: params.imageUrl,
      brand: { '@type': 'Brand', name: params.organizationName },
      category: 'Shrimp',
      countryOfOrigin: { '@type': 'Country', name: 'Ecuador' },
      offers: {
        '@type': 'Offer',
        url: `${origin}/tienda`,
        availability: 'https://schema.org/InStock',
      },
    },
  ];
}

export function recipeStructuredData(params: {
  name: string;
  description: string;
  imageUrl?: string;
  path: string;
}): Record<string, unknown> {
  const origin = site();
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: params.name,
    description: params.description,
    image: params.imageUrl,
    url: `${origin}${params.path}`,
    recipeCategory: 'Shrimp',
    author: { '@type': 'Organization', name: environment.labelBrandName },
  };
}

export function productStructuredData(params: {
  name: string;
  description: string;
  imageUrl?: string;
  path: string;
  sku?: string;
}): Record<string, unknown> {
  const origin = site();
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: params.name,
    description: params.description,
    image: params.imageUrl,
    sku: params.sku,
    url: `${origin}${params.path}`,
    brand: { '@type': 'Brand', name: environment.labelBrandName },
  };
}