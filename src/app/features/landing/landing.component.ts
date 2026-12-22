import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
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
import { MareaStoryOriginComponent } from './components/marea-story-origin/marea-story-origin.component';
import { MareaLegacyTimelineComponent } from './components/marea-legacy-timeline/marea-legacy-timeline.component';
import { MareaTraceabilityFlowComponent } from './components/marea-traceability-flow/marea-traceability-flow.component';
import { MareaValuesGridComponent } from './components/marea-values-grid/marea-values-grid.component';
import { MareaTestimonialsComponent } from './components/marea-testimonials/marea-testimonials.component';
import { MareaFinalCtaComponent } from './components/marea-final-cta/marea-final-cta.component';
import { MareaMarySectionComponent } from './components/marea-mary-section/marea-mary-section.component';
import { MareaExploreGateComponent } from './components/marea-explore-gate/marea-explore-gate.component';
import { MareaRecipesTrendingComponent } from '../recipes/public/marea-recipes-trending/marea-recipes-trending.component';
import { LandingImageFallbackDirective } from './directives/landing-image-fallback.directive';
import { MareaBrandAssets } from './marea-brand-assets';
import { MareaLandingImages } from './marea-landing-images';
import { environment } from '../../../environments/environment';
import { MAREA_CHAT_OPEN_EVENT } from './components/marea-mary-section/marea-mary-section.component';

const LANDING_INTRO_SEEN_KEY = 'marea-alta-landing-intro-seen';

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
    MareaExploreGateComponent,
    MareaStoryOriginComponent,
    MareaLegacyTimelineComponent,
    MareaTraceabilityFlowComponent,
    MareaValuesGridComponent,
    MareaTestimonialsComponent,
    MareaMarySectionComponent,
    MareaRecipesTrendingComponent,
    MareaFinalCtaComponent,
    LandingImageFallbackDirective,
  ],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss',
})
export class LandingComponent implements OnInit, OnDestroy {
  private doc = inject(DOCUMENT);
  protected brand = inject(PublicBrandingService);

  readonly CONSUMER_PACKAGE_EXAMPLE_URL = MareaLandingImages.consumerPackageExample;
  readonly brandIsotipoUrl = MareaBrandAssets.logos.isotipoBlanco;

  /** Full-screen intro video on each visit (autoplay policies require muted until user unmutes). */
  readonly introVideoSrc = signal(
    environment.introVideoUrl?.trim() ||
      environment.introVideoFallbackUrl?.trim() ||
      '',
  );
  private readonly introVideoFallbackUrl = environment.introVideoFallbackUrl?.trim() || null;

  introVisible = signal(false);
  introMuted = signal(true);
  private introVideoEl = viewChild<ElementRef<HTMLVideoElement>>('introVideo');

  ngOnInit(): void {
    const hasVideo = Boolean(this.introVideoSrc().trim());
    const seen =
      this.doc.defaultView?.localStorage?.getItem(LANDING_INTRO_SEEN_KEY) === '1';
    const show = hasVideo && !seen;
    this.introVisible.set(show);
    if (show) {
      this.lockBodyScroll();
    } else {
      this.unlockBodyScroll();
    }
  }

  ngOnDestroy(): void {
    this.unlockBodyScroll();
  }

  dismissIntro(): void {
    const v = this.introVideoEl()?.nativeElement;
    if (v) {
      v.pause();
    }
    this.introVisible.set(false);
    try {
      this.doc.defaultView?.localStorage?.setItem(LANDING_INTRO_SEEN_KEY, '1');
    } catch {
      /* private mode */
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

  scrollToSection(id: string): void {
    this.doc.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  openMary(): void {
    window.dispatchEvent(new CustomEvent(MAREA_CHAT_OPEN_EVENT, { detail: {} }));
  }

  private lockBodyScroll(): void {
    if (this.introVisible()) {
      this.doc.body.style.overflow = 'hidden';
    }
  }

  private unlockBodyScroll(): void {
    this.doc.body.style.overflow = '';
  }
}
