import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { LanguageToggleComponent } from '../../shared/components/language-toggle/language-toggle.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { PublicBrandingService } from '../../core/services/public-branding.service';
import { MareaHeroSectionComponent } from './components/marea-hero-section/marea-hero-section.component';
import { MareaProductShowcaseComponent } from './components/marea-product-showcase/marea-product-showcase.component';
import { MareaStoryOriginComponent } from './components/marea-story-origin/marea-story-origin.component';
import { MareaLegacyTimelineComponent } from './components/marea-legacy-timeline/marea-legacy-timeline.component';
import { MareaTraceabilityFlowComponent } from './components/marea-traceability-flow/marea-traceability-flow.component';
import { MareaValuesGridComponent } from './components/marea-values-grid/marea-values-grid.component';
import { MareaTestimonialsComponent } from './components/marea-testimonials/marea-testimonials.component';
import { MareaFinalCtaComponent } from './components/marea-final-cta/marea-final-cta.component';
import { MareaMarySectionComponent } from './components/marea-mary-section/marea-mary-section.component';
import { MareaRecipesTrendingComponent } from '../recipes/public/marea-recipes-trending/marea-recipes-trending.component';
import { MareaBrandAssets } from './marea-brand-assets';
import { environment } from '../../../environments/environment';
import { MAREA_CHAT_OPEN_EVENT } from './components/marea-mary-section/marea-mary-section.component';

const LANDING_INTRO_SEEN_KEY = 'marea-alta-landing-intro-seen';

type VideoOverlayMode = 'intro' | 'expand';

/**
 * Public marketing landing. Mobile-first: default layout is for narrow viewports;
 * wider layouts use `min-width` in SCSS (shared tokens in `./styles/marea-tokens`).
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslocoPipe,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    LanguageToggleComponent,
    ThemeToggleComponent,
    MareaHeroSectionComponent,
    MareaProductShowcaseComponent,
    MareaStoryOriginComponent,
    MareaLegacyTimelineComponent,
    MareaTraceabilityFlowComponent,
    MareaValuesGridComponent,
    MareaTestimonialsComponent,
    MareaFinalCtaComponent,
    MareaMarySectionComponent,
    MareaRecipesTrendingComponent,
  ],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit, OnDestroy {
  private doc = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);

  protected brand = inject(PublicBrandingService);

  readonly brandIsotipoUrl = MareaBrandAssets.logos.isotipoBlanco;
  readonly footerWordmarkUrl = MareaBrandAssets.logos.wordmarkBlanco;
  readonly footerSelloUrl = MareaBrandAssets.sellos.calidadExportacionBlanco;

  readonly introVideoSrc = signal(
    environment.introVideoUrl?.trim() ||
      environment.introVideoFallbackUrl?.trim() ||
      '',
  );
  private readonly introVideoFallbackUrl = environment.introVideoFallbackUrl?.trim() || null;

  videoOverlayOpen = signal(false);
  videoOverlayMode = signal<VideoOverlayMode>('intro');
  inlineHeroVideo = signal(false);
  introMuted = signal(true);
  private introVideoEl = viewChild<ElementRef<HTMLVideoElement>>('introVideo');

  constructor() {
    afterNextRender(() => this.syncVideoExperienceFromClient());
  }

  ngOnInit(): void {
    const hasVideo = Boolean(this.introVideoSrc().trim());
    if (!isPlatformBrowser(this.platformId)) {
      this.inlineHeroVideo.set(hasVideo);
    }
  }

  /** localStorage only exists in the browser; SSR must not leave the intro open after hydrate. */
  private syncVideoExperienceFromClient(): void {
    const hasVideo = Boolean(this.introVideoSrc().trim());
    const seen =
      this.doc.defaultView?.localStorage?.getItem(LANDING_INTRO_SEEN_KEY) === '1';
    const showIntro = hasVideo && !seen;
    this.inlineHeroVideo.set(hasVideo && !showIntro);
    if (showIntro) {
      this.videoOverlayMode.set('intro');
      this.videoOverlayOpen.set(true);
      this.lockBodyScroll();
      return;
    }
    this.videoOverlayOpen.set(false);
    this.unlockBodyScroll();
  }

  ngOnDestroy(): void {
    this.unlockBodyScroll();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.videoOverlayOpen()) {
      this.closeVideoOverlay(this.videoOverlayMode() === 'intro');
    }
  }

  openVideoLightbox(): void {
    if (!this.introVideoSrc().trim()) return;
    this.videoOverlayMode.set('expand');
    this.videoOverlayOpen.set(true);
    this.introMuted.set(true);
    this.lockBodyScroll();
    queueMicrotask(() => {
      const v = this.introVideoEl()?.nativeElement;
      if (v) {
        v.currentTime = 0;
        void v.play().catch(() => {});
      }
    });
  }

  onOverlayVideoEnded(): void {
    if (this.videoOverlayMode() === 'intro') {
      this.closeVideoOverlay(true);
    }
  }

  closeVideoOverlay(markIntroSeen: boolean): void {
    const v = this.introVideoEl()?.nativeElement;
    if (v) {
      v.pause();
    }
    this.videoOverlayOpen.set(false);
    if (markIntroSeen) {
      try {
        this.doc.defaultView?.localStorage?.setItem(LANDING_INTRO_SEEN_KEY, '1');
      } catch {
        /* private mode */
      }
      this.inlineHeroVideo.set(Boolean(this.introVideoSrc().trim()));
    }
    this.unlockBodyScroll();
  }

  toggleIntroSound(): void {
    const v = this.introVideoEl()?.nativeElement;
    if (!v) return;
    v.muted = !v.muted;
    this.introMuted.set(v.muted);
    void v.play().catch(() => {});
  }

  onIntroVideoError(event: Event): void {
    const fallback = this.introVideoFallbackUrl;
    if (!fallback) return;
    const video = event.target as HTMLVideoElement | null;
    if (!video || video.dataset['videoFallback'] === '1') return;
    video.dataset['videoFallback'] = '1';
    this.introVideoSrc.set(fallback);
    void video.load();
    void video.play().catch(() => {});
  }

  openMary(): void {
    window.dispatchEvent(new CustomEvent(MAREA_CHAT_OPEN_EVENT, { detail: {} }));
  }

  private lockBodyScroll(): void {
    this.doc.body.style.overflow = 'hidden';
  }

  private unlockBodyScroll(): void {
    this.doc.body.style.overflow = '';
  }
}