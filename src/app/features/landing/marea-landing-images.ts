/**
 * Landing imagery — brand assets locally; S3 for story/trace where no local copy yet.
 */
import { MareaBrandAssets } from './marea-brand-assets';

const LANDING_ASSETS = 'assets/images/landing';
const BRAND = MareaBrandAssets;

export const MareaLandingImages = {
  /** Hero full-bleed (PDF: camarón close-up / tono rosado) */
  heroBackground: BRAND.fondos.heroCamaronRosado,
  /** Product shot — official empaque */
  heroProduct: BRAND.empaque,
  story: 'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/Foto_pareja.png',
  consumerPackageExample:
    'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/ejemplo_de_empaque.png',
  finalCtaMenu: `${LANDING_ASSETS}/final-cta-menu.png`,
  timeline: {
    e1: BRAND.fondos.tramaOlasCeleste,
    e2:
      'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/sustancia-ocultas-camaron.jpg',
    e3:
      'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/metabisulfito-de-sodio.jpeg',
    e4: BRAND.empaque,
  },
  trace: {
    valueProposition:
      'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/Imagen_propuesta_de_valor.png',
    s1: 'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/genetica_y_larvas.png',
    s2:
      'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/cultivo_extensivo_saludable.png',
    s3:
      'https://marea-alta.s3.us-east-1.amazonaws.com/landing-images/transformacion_empaque.png',
  },
  testimonials: {
    t1: `${LANDING_ASSETS}/testimonial-t1.jpg`,
    t2: `${LANDING_ASSETS}/testimonial-t2.jpg`,
    t3: `${LANDING_ASSETS}/testimonial-t3.jpg`,
    t4: `${LANDING_ASSETS}/testimonial-t4.jpg`,
    t5: `${LANDING_ASSETS}/testimonial-t5.jpg`,
  },
} as const;

/** Local fallbacks when remote URLs fail (thematic filenames under assets/images/landing). */
export const MareaLandingImageFallbacks = {
  heroBackground: BRAND.fondos.heroCamaronRosado,
  heroProduct: BRAND.empaque,
  story: `${LANDING_ASSETS}/story-founders.png`,
  consumerPackageExample: BRAND.empaque,
  finalCtaMenu: `${LANDING_ASSETS}/final-cta-menu.png`,
  'timeline.e1': BRAND.fondos.tramaOlasCeleste,
  'timeline.e2': `${LANDING_ASSETS}/timeline-e2-chemicals.jpg`,
  'timeline.e3': `${LANDING_ASSETS}/timeline-e3-metabisulfite.jpeg`,
  'timeline.e4': BRAND.empaque,
  'trace.valueProposition': `${LANDING_ASSETS}/trace-value-proposition.png`,
  'trace.s1': `${LANDING_ASSETS}/trace-s1-genetics.png`,
  'trace.s2': `${LANDING_ASSETS}/trace-s2-cultivation.png`,
  'trace.s3': `${LANDING_ASSETS}/trace-s3-packaging.png`,
  'testimonials.t1': `${LANDING_ASSETS}/testimonial-t1.jpg`,
  'testimonials.t2': `${LANDING_ASSETS}/testimonial-t2.jpg`,
  'testimonials.t3': `${LANDING_ASSETS}/testimonial-t3.jpg`,
  'testimonials.t4': `${LANDING_ASSETS}/testimonial-t4.jpg`,
  'testimonials.t5': `${LANDING_ASSETS}/testimonial-t5.jpg`,
} as const;

export type MareaLandingImageFallbackKey = keyof typeof MareaLandingImageFallbacks;

export function resolveMareaLandingImageFallback(key: string): string | null {
  return MareaLandingImageFallbacks[key as MareaLandingImageFallbackKey] ?? null;
}