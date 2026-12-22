import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { filter } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { landingStructuredData } from './seo-structured-data';
import { SeoService } from './seo.service';
import type { SeoProfileId, SeoRouteData } from './seo.types';

@Injectable({ providedIn: 'root' })
export class SeoCoordinatorService {
  private router = inject(Router);
  private transloco = inject(TranslocoService);
  private seo = inject(SeoService);
  private doc = inject(DOCUMENT);

  init(): void {
    if (typeof window === 'undefined') {
      this.sync();
      return;
    }
    this.installAnalyticsIfConfigured();
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.sync());

    this.transloco.langChanges$.subscribe(() => this.sync());
    this.sync();
  }

  private sync(): void {
    const routeData = this.collectRouteSeo();
    const path = this.router.url.split('?')[0].split('#')[0];

    if (routeData.robots === 'noindex,nofollow' && !routeData.profile) {
      this.seo.applyPage({
        title: this.transloco.translate('app.documentTitle'),
        description: this.transloco.translate('seo.fallback.consoleDescription'),
        path,
        robots: 'noindex,nofollow',
      });
      return;
    }

    const profile = routeData.profile;
    if (this.isDynamicPublicDetail(path)) {
      if (path.startsWith('/recetas/')) {
        this.applyProfile('recipesSearch', path);
      } else if (path.startsWith('/tienda/')) {
        this.applyProfile('storeCatalog', path);
      }
      return;
    }
    if (!profile) {
      return;
    }

    const prefix = `seo.profiles.${profile}`;
    const title = this.transloco.translate(`${prefix}.title`);
    const description = this.transloco.translate(`${prefix}.description`);
    const keywords = this.transloco.translate(`${prefix}.keywords`);

    let structuredData: Record<string, unknown>[] | undefined;
    if (routeData.structuredData === 'landing') {
      structuredData = landingStructuredData({
        organizationName: environment.labelBrandName,
        organizationDescription: this.transloco.translate('seo.structured.organizationDescription'),
        productName: this.transloco.translate('seo.structured.productName'),
        productDescription: this.transloco.translate('seo.structured.productDescription'),
        logoUrl: this.seo.absoluteAssetUrl(environment.labelLogoFallbackUrl),
        imageUrl: this.seo.absoluteAssetUrl('assets/images/landing/hero-product.jpg'),
      });
    }

    this.seo.applyPage({
      title,
      description,
      keywords,
      path,
      robots: routeData.robots ?? 'index,follow',
      structuredData,
    });
  }

  /** Recipe / store product pages set meta after API load. */
  private isDynamicPublicDetail(path: string): boolean {
    if (/^\/recetas\/[^/]+$/.test(path) && path !== '/recetas') return true;
    if (/^\/tienda\/[^/]+$/.test(path) && !this.isStoreUtilityPath(path)) return true;
    return false;
  }

  private isStoreUtilityPath(path: string): boolean {
    const utility = [
      '/tienda/carrito',
      '/tienda/checkout',
      '/tienda/pago',
      '/tienda/paypal',
      '/tienda/pedido',
    ];
    return utility.some((u) => path.startsWith(u));
  }

  private collectRouteSeo(): SeoRouteData {
    let snapshot = this.router.routerState.snapshot.root;
    let merged: SeoRouteData = {};
    while (snapshot.firstChild) {
      snapshot = snapshot.firstChild;
      const data = snapshot.data['seo'] as SeoRouteData | undefined;
      if (data) {
        merged = { ...merged, ...data };
      }
    }
    return merged;
  }

  private installAnalyticsIfConfigured(): void {
    const id = environment.googleAnalyticsMeasurementId?.trim();
    if (!id) return;
    const w = this.doc.defaultView as (Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void }) | null;
    if (!w || w.gtag) return;
    w.dataLayer = w.dataLayer ?? [];
    w.gtag = function gtag(...args: unknown[]) {
      w.dataLayer!.push(args);
    };
    w.gtag('js', new Date());
    w.gtag('config', id);
    const script = this.doc.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    this.doc.head.appendChild(script);
  }

  applyProfile(profile: SeoProfileId, path?: string): void {
    const prefix = `seo.profiles.${profile}`;
    this.seo.applyPage({
      title: this.transloco.translate(`${prefix}.title`),
      description: this.transloco.translate(`${prefix}.description`),
      keywords: this.transloco.translate(`${prefix}.keywords`),
      path: path ?? this.router.url.split('?')[0],
    });
  }
}