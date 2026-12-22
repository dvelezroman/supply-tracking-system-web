import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';
import type { SeoPageInput, SeoRobots } from './seo.types';

const JSON_LD_ID = 'marea-seo-json-ld';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);

  private readonly defaultOgImage = this.absoluteAssetUrl(
    'assets/images/landing/hero-product.jpg',
  );

  applyPage(input: SeoPageInput): void {
    const robots: SeoRobots = input.robots ?? 'index,follow';
    const canonicalPath = this.normalizePath(input.path ?? this.doc.location?.pathname ?? '/');
    const canonicalUrl = this.absoluteUrl(canonicalPath);
    const image = input.imageUrl ?? this.defaultOgImage;
    const ogType = input.type ?? 'website';

    this.title.setTitle(input.title);

    this.setNamedTag('description', input.description);
    if (input.keywords) {
      this.setNamedTag('keywords', input.keywords);
    }
    this.setNamedTag('robots', robots);
    this.setNamedTag('googlebot', robots);

    this.setLinkCanonical(canonicalUrl);

    this.setOgTag('og:title', input.title);
    this.setOgTag('og:description', input.description);
    this.setOgTag('og:type', ogType);
    this.setOgTag('og:url', canonicalUrl);
    this.setOgTag('og:site_name', environment.labelBrandName);
    this.setOgTag('og:image', image);
    this.setOgTag('og:locale', this.doc.documentElement.lang === 'en' ? 'en_US' : 'es_EC');

    this.setNamedTag('twitter:card', 'summary_large_image');
    this.setNamedTag('twitter:title', input.title);
    this.setNamedTag('twitter:description', input.description);
    this.setNamedTag('twitter:image', image);

    if (input.structuredData) {
      this.setJsonLd(input.structuredData);
    } else {
      this.clearJsonLd();
    }
  }

  setJsonLd(data: Record<string, unknown> | Record<string, unknown>[]): void {
    this.clearJsonLd();
    const script = this.doc.createElement('script');
    script.id = JSON_LD_ID;
    script.type = 'application/ld+json';
    script.text = JSON.stringify(Array.isArray(data) ? data : [data]);
    this.doc.head.appendChild(script);
  }

  clearJsonLd(): void {
    this.doc.getElementById(JSON_LD_ID)?.remove();
  }

  absoluteUrl(path: string): string {
    const base = environment.publicSiteUrl.replace(/\/$/, '');
    return `${base}${this.normalizePath(path)}`;
  }

  absoluteAssetUrl(assetPath: string): string {
    const normalized = assetPath.replace(/^\//, '');
    return this.absoluteUrl(`/${normalized}`);
  }

  private normalizePath(path: string): string {
    if (!path || path === '/') return '/';
    const withSlash = path.startsWith('/') ? path : `/${path}`;
    return withSlash.replace(/\/+$/, '') || '/';
  }

  private setNamedTag(name: string, content: string): void {
    if (this.meta.getTag(`name="${name}"`)) {
      this.meta.updateTag({ name, content });
    } else {
      this.meta.addTag({ name, content });
    }
  }

  private setOgTag(property: string, content: string): void {
    if (this.meta.getTag(`property="${property}"`)) {
      this.meta.updateTag({ property, content });
    } else {
      this.meta.addTag({ property, content });
    }
  }

  private setLinkCanonical(href: string): void {
    const head = this.doc.head;
    let link = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'canonical';
      head.appendChild(link);
    }
    link.href = href;
  }
}