import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { companionWebpUrl } from '../../landing-image-sources';
import { resolveMareaLandingImageFallback } from '../../marea-landing-images';

export type LandingPictureFit =
  | 'intrinsic'
  | 'cover'
  | 'contain'
  | 'frame'
  | 'thumb'
  | 'avatar'
  | 'trace-card';

@Component({
  selector: 'app-landing-picture',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './landing-picture.component.scss',
  host: {
    '[class.landing-picture--fill]': 'fillContainer()',
    '[class.landing-picture--fit-intrinsic]': "fit() === 'intrinsic'",
    '[class.landing-picture--fit-cover]': "fit() === 'cover'",
    '[class.landing-picture--fit-contain]': "fit() === 'contain'",
    '[class.landing-picture--fit-frame]': "fit() === 'frame'",
    '[class.landing-picture--fit-thumb]': "fit() === 'thumb'",
    '[class.landing-picture--fit-avatar]': "fit() === 'avatar'",
    '[class.landing-picture--fit-trace-card]': "fit() === 'trace-card'",
    '[style.--lp-aspect-ratio]': 'aspectRatio()',
    '[style.--lp-max-height]': 'maxHeight()',
    '[style.--lp-max-width]': 'maxWidth()',
    '[style.--lp-object-position]': 'objectPosition()',
  },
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

  /** How the image fits its slot (styles live on this component — not parent SCSS). */
  readonly fit = input<LandingPictureFit>('intrinsic');
  /** Fill an absolute-positioned media layer (hero). */
  readonly fillContainer = input(false, { transform: booleanAttribute });
  readonly aspectRatio = input<string | null>(null);
  readonly maxHeight = input<string | null>(null);
  readonly maxWidth = input<string | null>(null);
  readonly objectPosition = input<string | null>(null);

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