import {
  Component,
  Input,
  OnInit,
  inject,
  signal,
  ChangeDetectionStrategy,
  PLATFORM_ID,
} from '@angular/core';
import { DecimalPipe, isPlatformBrowser } from '@angular/common';
import { TranslocoDatePipe } from '../../core/i18n/transloco-date.pipe';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  PublicTraceService,
  type PublicTraceResponse,
} from './services/public-trace.service';
import { EVENT_TYPE_COLORS } from '../../core/models/traceability.model';
import { LanguageToggleComponent } from '../../shared/components/language-toggle/language-toggle.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { PublicBrandingService } from '../../core/services/public-branding.service';
import type { EventType } from '../../core/models/traceability.model';
import { buildTraceJourneyStages, publicTraceEventIcon } from './public-trace-journey';
import {
  harvestDaysSince,
  harvestInsightKind,
} from './public-trace-insights.util';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import type { PublicEvent } from './services/public-trace.service';

const SIZE_LABELS: Record<string, string | undefined> = {
  S16_20: '16/20',
  S21_25: '21/25',
  S26_30: '26/30',
  S31_35: '31/35',
  S36_40: '36/40',
  S41_50: '41/50',
};

@Component({
  selector: 'app-public-trace',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslocoPipe,
    LanguageToggleComponent,
    ThemeToggleComponent,
    TranslocoDatePipe,
    DecimalPipe,
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressBarModule,
    MatButtonModule,
    MatTooltipModule,
    MatExpansionModule,
    MatSnackBarModule,
  ],
  templateUrl: './public-trace.component.html',
  styleUrls: ['./public-trace.component.scss'],
})
export class PublicTraceComponent implements OnInit {
  /** Set when route is `/trace/:lotCode` */
  @Input() lotCode?: string;
  /** Set when route is `/trace/restaurant/:slug` */
  @Input() slug?: string;

  private publicTraceService = inject(PublicTraceService);
  private transloco = inject(TranslocoService);
  private snackBar = inject(MatSnackBar);
  private platformId = inject(PLATFORM_ID);
  protected branding = inject(PublicBrandingService);

  isLoading = signal(true);
  isPrintingPdf = signal(false);
  hasError = signal(false);
  trace = signal<PublicTraceResponse | null>(null);
  timelineMode = signal<'story' | 'list'>('story');
  storyIndex = signal(0);

  readonly eventTypeColors = EVENT_TYPE_COLORS;
  readonly sizeLabels = SIZE_LABELS;

  /** For error copy: slug or lot code the user tried to open */
  get traceLookupKey(): string {
    return this.slug ?? this.lotCode ?? '';
  }

  ngOnInit(): void {
    const req =
      this.slug != null && this.slug !== ''
        ? this.publicTraceService.getTraceByRestaurantSlug(this.slug)
        : this.lotCode != null && this.lotCode !== ''
          ? this.publicTraceService.getTrace(this.lotCode)
          : null;
    if (!req) {
      this.hasError.set(true);
      this.isLoading.set(false);
      return;
    }
    req.subscribe({
      next: (res) => {
        this.trace.set(res);
        this.storyIndex.set(0);
        this.timelineMode.set(res.events.length > 0 ? 'story' : 'list');
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  eventTypeLabel(type: string): string {
    const key = `eventTypes.${type}`;
    const out = this.transloco.translate(key);
    return out === key ? type.replace(/_/g, ' ') : out;
  }

  actorTypeLabel(type: string | null | undefined): string {
    if (type == null || type === '') return '—';
    const key = `actorTypes.${type}`;
    const out = this.transloco.translate(key);
    return out === key ? type.replace(/_/g, ' ') : out;
  }

  presentationLabel(code: string | null | undefined): string {
    if (code == null || code === '') return '—';
    const key = `presentation.${code}`;
    const out = this.transloco.translate(key);
    return out === key ? code : out;
  }

  packagingLabel(code: string | null | undefined): string {
    if (code == null || code === '') return '—';
    const key = `packaging.${code}`;
    const out = this.transloco.translate(key);
    return out === key ? code : out;
  }

  sizeLabelDisplay(classification: string | null | undefined): string {
    if (classification == null || classification === '') return '—';
    return this.sizeLabels[classification] ?? classification;
  }

  journeyStages(t: PublicTraceResponse) {
    return buildTraceJourneyStages(t.events);
  }

  eventIcon(type: string): string {
    return publicTraceEventIcon(type as EventType);
  }

  harvestInsight(t: PublicTraceResponse): { key: string; params?: Record<string, number> } | null {
    const days = harvestDaysSince(t.lot.harvestDate);
    if (days == null) return null;
    const kind = harvestInsightKind(days);
    if (kind === 'today') return { key: 'publicTrace.harvestInsightToday' };
    if (kind === 'days') return { key: 'publicTrace.harvestInsightDays', params: { days } };
    if (kind === 'weeks') {
      const weeks = Math.max(1, Math.round(days / 7));
      return { key: 'publicTrace.harvestInsightWeeks', params: { weeks } };
    }
    const months = Math.max(1, Math.round(days / 30));
    return { key: 'publicTrace.harvestInsightMonths', params: { months } };
  }

  setTimelineMode(mode: 'story' | 'list'): void {
    this.timelineMode.set(mode);
  }

  storyEvent(t: PublicTraceResponse): PublicEvent | null {
    const events = t.events;
    if (!events.length) return null;
    const i = Math.min(Math.max(this.storyIndex(), 0), events.length - 1);
    return events[i];
  }

  storyPrev(t: PublicTraceResponse): void {
    if (!t.events.length) return;
    this.storyIndex.update((i) => Math.max(0, i - 1));
  }

  storyNext(t: PublicTraceResponse): void {
    if (!t.events.length) return;
    this.storyIndex.update((i) => Math.min(t.events.length - 1, i + 1));
  }

  storyGoTo(t: PublicTraceResponse, index: number): void {
    if (index < 0 || index >= t.events.length) return;
    this.storyIndex.set(index);
  }

  canStoryPrev(): boolean {
    return this.storyIndex() > 0;
  }

  canStoryNext(t: PublicTraceResponse): boolean {
    return this.storyIndex() < t.events.length - 1;
  }

  async shareTrace(t: PublicTraceResponse): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const url = window.location.href;
    const product = t.lot.product.name ?? t.lot.lotCode ?? 'Marea Alta';
    const text = t.restaurant
      ? this.transloco.translate('publicTrace.shareTextRestaurant', {
          restaurant: t.restaurant.name,
          lot: t.lot.lotCode ?? '',
          product,
        })
      : this.transloco.translate('publicTrace.shareText', {
          lot: t.lot.lotCode ?? '',
          product,
        });
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: product, text, url });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url);
      this.snackBar.open(this.transloco.translate('publicTrace.shareCopied'), undefined, {
        duration: 3200,
        horizontalPosition: 'center',
      });
    } catch {
      this.snackBar.open(this.transloco.translate('publicTrace.shareFailed'), undefined, {
        duration: 4000,
      });
    }
  }

  participantSlots(t: PublicTraceResponse) {
    return [
      {
        roleKey: 'publicTrace.roles.lab',
        icon: 'science',
        data: t.lot.origin.lab,
      },
      {
        roleKey: 'publicTrace.roles.maturation',
        icon: 'water',
        data: t.lot.origin.maturation,
      },
      {
        roleKey: 'publicTrace.roles.coPacker',
        icon: 'factory',
        data: t.lot.origin.coPacker,
      },
    ].filter((s) => s.data.name);
  }

  printPage(): void {
    const t = this.trace();
    if (!t || this.isPrintingPdf()) return;
    const lang = this.transloco.getActiveLang() === 'en' ? 'en' : 'es';
    const req =
      this.slug != null && this.slug !== ''
        ? this.publicTraceService.downloadTracePdfByRestaurant(this.slug, lang)
        : this.lotCode != null && this.lotCode !== ''
          ? this.publicTraceService.downloadTracePdf(this.lotCode, lang)
          : null;
    if (!req) return;

    this.isPrintingPdf.set(true);
    req.subscribe({
      next: (blob) => {
        const code = t.lot.lotCode ?? this.slug ?? 'lote';
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = `trazabilidad-${code}.pdf`;
        link.click();
        URL.revokeObjectURL(objectUrl);
        this.isPrintingPdf.set(false);
        this.snackBar.open(this.transloco.translate('publicTrace.printPdfSuccess'), undefined, {
          duration: 4000,
        });
      },
      error: () => {
        this.isPrintingPdf.set(false);
        this.snackBar.open(this.transloco.translate('errors.pdfDownloadFailed'), undefined, {
          duration: 5000,
        });
      },
    });
  }

  /** Human-readable dispatch line when operators store quantity/unit/channel in metadata. */
  dispatchMetaLine(meta: Record<string, unknown> | null | undefined): string | null {
    if (!meta || typeof meta !== 'object') return null;
    const qty = meta['quantity'];
    const unit = meta['unit'];
    if (qty == null || qty === '' || unit == null || unit === '') return null;
    const channel = meta['channel'];
    const base = `${qty} ${unit}`;
    return channel ? `${base} · ${channel}` : base;
  }
}
