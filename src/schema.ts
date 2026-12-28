/**
 * astro-local-seo-kit — Type-safe JSON-LD builders for German/DACH local business websites.
 * Strictly aligned with Schema.org & Google Search Central structured data guidelines.
 *
 * @license MIT
 * @author Sol Creation (https://www.sol-creation.net/)
 */

export interface OpeningHoursSlot {
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

export interface LocalBusinessConfig {
  siteUrl: string;
  businessType?: string;
  name: string;
  legalName?: string;
  description: string;
  telephone?: string;
  email?: string;
  logoUrl?: string;
  imageUrl?: string;
  priceRange?: string;
  streetAddress: string;
  postalCode: string;
  addressLocality: string;
  addressRegion?: string;
  addressCountry?: string;
  latitude?: number;
  longitude?: number;
  areaServed?: string[];
  sameAs?: string[];
  openingHours?: OpeningHoursSlot[];
  inLanguage?: string;
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServiceConfig {
  siteUrl: string;
  pageUrl: string;
  name: string;
  description: string;
  serviceType: string;
  areaServed?: string[];
}

export function normalizeCanonicalUrl(siteUrl: string, pathname = '/'): string {
  const base = siteUrl.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return cleanPath === '/' ? `${base}/` : `${base}${cleanPath.replace(/\/+$/, '')}`;
}

export function buildLocalBusinessGraph(config: LocalBusinessConfig): Record<string, unknown> {
  const origin = config.siteUrl.replace(/\/+$/, '');
  const businessId = `${origin}/#business`;
  const websiteId = `${origin}/#website`;

  const businessNode: Record<string, unknown> = {
    '@type': config.businessType || 'LocalBusiness',
    '@id': businessId,
    name: config.name,
    url: `${origin}/`,
    description: config.description,
    address: {
      '@type': 'PostalAddress',
      streetAddress: config.streetAddress,
      postalCode: config.postalCode,
      addressLocality: config.addressLocality,
      ...(config.addressRegion ? { addressRegion: config.addressRegion } : {}),
      addressCountry: config.addressCountry || 'DE',
    },
  };

  if (config.legalName) businessNode.legalName = config.legalName;
  if (config.telephone) businessNode.telephone = config.telephone;
  if (config.email) businessNode.email = config.email;
  if (config.logoUrl) businessNode.logo = config.logoUrl;
  if (config.imageUrl) businessNode.image = config.imageUrl;
  if (config.priceRange) businessNode.priceRange = config.priceRange;

  if (typeof config.latitude === 'number' && typeof config.longitude === 'number') {
    businessNode.geo = {
      '@type': 'GeoCoordinates',
      latitude: config.latitude,
      longitude: config.longitude,
    };
  }

  if (config.areaServed?.length) {
    businessNode.areaServed = config.areaServed.map((place) => ({
      '@type': 'AdministrativeArea',
      name: place,
    }));
  }

  if (config.sameAs?.length) {
    businessNode.sameAs = config.sameAs;
  }

  if (config.openingHours?.length) {
    businessNode.openingHoursSpecification = config.openingHours.map((slot) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: slot.dayOfWeek,
      opens: slot.opens,
      closes: slot.closes,
    }));
  }

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${origin}/`,
    name: config.name,
    inLanguage: config.inLanguage || 'de-DE',
    publisher: { '@id': businessId },
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [businessNode, websiteNode],
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildFaqSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildServiceSchema(config: ServiceConfig): Record<string, unknown> {
  const origin = config.siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: config.name,
    description: config.description,
    serviceType: config.serviceType,
    url: config.pageUrl,
    provider: { '@id': `${origin}/#business` },
    ...(config.areaServed?.length
      ? {
          areaServed: config.areaServed.map((place) => ({
            '@type': 'AdministrativeArea',
            name: place,
          })),
        }
      : {}),
  };
}

/**
 * Safely serializes JSON-LD for embedding inside <script type="application/ld+json">.
 * Escapes closing script tags and HTML-sensitive sequences.
 */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
