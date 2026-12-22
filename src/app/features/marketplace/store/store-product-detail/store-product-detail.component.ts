import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  effect,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatIconModule } from '@angular/material/icon';
import { MarketplacePublicApiService } from '../../services/marketplace-api.service';
import { CartService } from '../../services/cart.service';
import type {
  MarketplaceProduct,
  MarketplaceProductImage,
} from '../../models/marketplace.model';
import {
  marketplaceProductImageSrc,
  primaryMarketplaceImageSrc,
} from '../../utils/marketplace-media';
import { formatMoney } from '../../utils/money';
import {
  cartLineFromProduct,
  effectiveUnitPriceCents,
  totalDiscountPercent,
} from '../../utils/marketplace-pricing.util';
import { StoreImageLightboxComponent } from '../components/store-image-lightbox/store-image-lightbox.component';
import { SeoService } from '../../../../core/seo/seo.service';
import { productStructuredData } from '../../../../core/seo/seo-structured-data';

@Component({
  selector: 'app-store-product-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslocoPipe,
    MatIconModule,
    StoreImageLightboxComponent,
  ],
  templateUrl: './store-product-detail.component.html',
  styleUrl: './store-product-detail.component.scss',
})
export class StoreProductDetailComponent implements OnInit, OnDestroy {
  @Input() slug!: string;

  private api = inject(MarketplacePublicApiService);
  private cart = inject(CartService);
  private i18n = inject(TranslocoService);
  private seo = inject(SeoService);
  private addedTimer: ReturnType<typeof setTimeout> | null = null;

  isLoading = signal(false);
  product = signal<MarketplaceProduct | null>(null);
  qty = signal(1);
  activeImage = signal<string | null>(null);
  isAdding = signal(false);
  added = signal(false);
  lightboxOpen = signal(false);
  readonly formatMoney = formatMoney;

  constructor() {
    effect(() => {
      const p = this.product();
      if (!p) return;
      const path = `/tienda/${p.slug}`;
      const desc = (p.description ?? p.name).trim();
      const description =
        desc.length > 155 ? `${desc.slice(0, 152)}…` : desc;
      const rawImage = primaryMarketplaceImageSrc(p.images);
      const imageUrl = rawImage
        ? rawImage.startsWith('http')
          ? rawImage
          : this.seo.absoluteAssetUrl(rawImage.replace(/^\//, ''))
        : undefined;
      this.seo.applyPage({
        title: this.i18n.translate('seo.dynamic.productTitle', { name: p.name }),
        description,
        keywords: this.i18n.translate('seo.profiles.storeCatalog.keywords'),
        path,
        type: 'product',
        imageUrl,
        structuredData: productStructuredData({
          name: p.name,
          description,
          path,
          sku: p.sku,
          imageUrl,
        }),
      });
    });
  }

  salePriceCents(p: MarketplaceProduct): number {
    return effectiveUnitPriceCents(p);
  }

  hasDiscount(p: MarketplaceProduct): boolean {
    return totalDiscountPercent(p) > 0;
  }

  totalDiscount(p: MarketplaceProduct): number {
    return totalDiscountPercent(p);
  }

  ngOnInit(): void {
    this.isLoading.set(true);
    this.api.getBySlug(this.slug).subscribe({
      next: (res) => {
        this.product.set(res.data);
        this.activeImage.set(primaryMarketplaceImageSrc(res.data.images));
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  ngOnDestroy(): void {
    if (this.addedTimer) clearTimeout(this.addedTimer);
  }

  imageSrc(img: MarketplaceProductImage): string {
    return marketplaceProductImageSrc(img);
  }

  selectImage(img: MarketplaceProductImage): void {
    this.activeImage.set(marketplaceProductImageSrc(img));
  }

  setQty(next: number): void {
    const p = this.product();
    if (!p) return;
    const safe = Math.min(p.stockQty, Math.max(1, Math.floor(next) || 1));
    this.qty.set(safe);
  }

  openLightbox(): void {
    if (!this.activeImage()) return;
    this.lightboxOpen.set(true);
  }

  closeLightbox(): void {
    this.lightboxOpen.set(false);
  }

  addToCart(): void {
    const p = this.product();
    if (!p || p.stockQty < 1 || this.isAdding() || this.added()) return;

    this.isAdding.set(true);
    this.cart.add(cartLineFromProduct(p, this.activeImage()), this.qty());

    window.setTimeout(() => {
      this.isAdding.set(false);
      this.added.set(true);
      if (this.addedTimer) clearTimeout(this.addedTimer);
      this.addedTimer = setTimeout(() => this.added.set(false), 1600);
    }, 180);
  }
}
