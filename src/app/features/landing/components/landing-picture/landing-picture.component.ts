import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { companionWebpUrl } from '../../landing-image-sources';
import { resolveMareaLandingImageFallback } from '../../marea-landing-images';

@Component({
  selector: 'app-landing-picture',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host,
      picture {
        display: contents;
      }
    `,
  ],
  template: `
    @if (webpSrc(); as webp) {
      <picture>
        <source [srcset]="webp" type="image/webp" />
        <img
          [class]="imgClass()"
          [src]="displaySrc()"
          [alt]="alt()"
          [width]="width()"
          [height]="height()"
          [attr.loading]="loading()"
          [attr.fetchpriority]="fetchPriority()"
          [attr.decoding]="decoding()"
          (error)="onImgError()"
        />
      </picture>
    } @else {
      <img
        [class]="imgClass()"
        [src]="displaySrc()"
        [alt]="alt()"
        [width]="width()"
        [height]="height()"
        [attr.loading]="loading()"
        [attr.fetchpriority]="fetchPriority()"
        [attr.decoding]="decoding()"
        (error)="onImgError()"
      />
    }
  `,
})
export class LandingPictureComponent {
  readonly src = input.required<string>();
  readonly fallbackKey = input<string | null>(null);
  readonly alt = input.required<string>();
  readonly imgClass = input('', { alias: 'class' });
  readonly width = input<number | string | null>(null);
  readonly height = input<number | string | null>(null);
  readonly loading = input<'lazy' | 'eager' | null>('lazy');
  readonly fetchPriority = input<'high' | 'low' | 'auto' | null>(null);
  readonly decoding = input<'async' | 'auto' | 'sync' | null>('async');

  private readonly resolvedSrc = signal<string | null>(null);
  private fallbackUsed = false;

  readonly displaySrc = computed(() => this.resolvedSrc() ?? this.src());
  readonly webpSrc = computed(() => companionWebpUrl(this.displaySrc()));

  onImgError(): void {
    if (this.fallbackUsed) return;
    const key = this.fallbackKey();
    if (!key) return;
    const fallback = resolveMareaLandingImageFallback(key);
    if (!fallback) return;
    this.fallbackUsed = true;
    this.resolvedSrc.set(fallback);
  }
}