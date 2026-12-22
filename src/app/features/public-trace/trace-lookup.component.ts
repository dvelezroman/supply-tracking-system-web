import {
  Component,
  computed,
  inject,
  signal,
  ChangeDetectionStrategy,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { MatExpansionModule } from '@angular/material/expansion';
import { firstValueFrom } from 'rxjs';
import { LanguageToggleComponent } from '../../shared/components/language-toggle/language-toggle.component';
import { ThemeToggleComponent } from '../../shared/components/theme-toggle/theme-toggle.component';
import { PublicBrandingService } from '../../core/services/public-branding.service';
import {
  buildLotCodeBaseFromLookup,
  harvestMmyyFromParts,
  isCompleteLookupSelection,
  LOT_LOOKUP_PACKAGING_SEGMENTS,
  LOT_LOOKUP_POOL_NUMBERS,
  LOT_LOOKUP_PRESENTATION_SEGMENTS,
  type LotLookupPackagingSegment,
  type LotLookupPresentationSegment,
} from '../../core/lot-code/lot-code-segments';
import {
  lookupFacetHarvestMonths,
  lookupFacetHarvestYears,
  lookupFacetPackaging,
  lookupFacetPools,
  lookupFacetPresentations,
  type LookupCatalogEntry,
  type LookupPartialSelection,
} from '../../core/lot-code/lookup-catalog-filter';
import { MareaBrandAssets } from '../landing/marea-brand-assets';
import { MareaMaryShrimpComponent } from '../../shared/components/marea-mary-shrimp/marea-mary-shrimp.component';
import { PublicTraceService } from './services/public-trace.service';

export type LookupMaryFeedback = 'none' | 'searching' | 'found' | 'notFound' | 'pickVariant';

const MARY_FOUND_NAV_DELAY_MS = 1400;
const AUTO_RESOLVE_DEBOUNCE_MS = 450;

@Component({
  selector: 'app-trace-lookup',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    RouterLink,
    TranslocoPipe,
    LanguageToggleComponent,
    ThemeToggleComponent,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatExpansionModule,
    MareaMaryShrimpComponent,
  ],
  templateUrl: './trace-lookup.component.html',
  styleUrl: './trace-lookup.component.scss',
})
export class TraceLookupComponent implements OnInit {
  private router = inject(Router);
  private publicTrace = inject(PublicTraceService);
  private transloco = inject(TranslocoService);
  private destroyRef = inject(DestroyRef);
  protected branding = inject(PublicBrandingService);

  private autoResolveTimer: ReturnType<typeof setTimeout> | null = null;

  readonly trustPills = [
    { icon: 'verified_user', key: 'traceLookup.trustVerified' },
    { icon: 'no_accounts', key: 'traceLookup.trustNoSignup' },
    { icon: 'route', key: 'traceLookup.trustJourney' },
  ] as const;

  readonly formStepDefs: ReadonlyArray<{
    id: 'pool' | 'harvest' | 'presentation' | 'packaging';
    icon: string;
  }> = [
    { id: 'pool', icon: 'water' },
    { id: 'harvest', icon: 'calendar_month' },
    { id: 'presentation', icon: 'set_meal' },
    { id: 'packaging', icon: 'inventory_2' },
  ];

  readonly empaqueImage = MareaBrandAssets.empaque;
  readonly empaqueLabelDetail = MareaBrandAssets.empaqueLabelDetail;
  readonly traceLabelLotStrip = MareaBrandAssets.traceLabelLotStrip;
  readonly labelGuideSampleCode = 'P1-0726-PD-IQF';

  readonly harvestMonths = Array.from({ length: 12 }, (_, i) => i + 1);
  readonly harvestYears = this.buildHarvestYearOptions();

  catalog = signal<LookupCatalogEntry[]>([]);

  poolNumber = signal<number | null>(null);
  harvestMonth = signal<number | null>(null);
  harvestYear = signal<number | null>(null);
  presentationSegment = signal<LotLookupPresentationSegment | ''>('');
  packagingSegment = signal<LotLookupPackagingSegment | ''>('');
  /** When several lots share the same base code on different suffixes. */
  matchedLotCodes = signal<string[]>([]);
  selectedLotCode = signal('');
  resolveError = signal(false);
  resolving = signal(false);
  maryFeedback = signal<LookupMaryFeedback>('none');

  private partialSelection = computed<LookupPartialSelection>(() => ({
    poolNumber: this.poolNumber(),
    harvestMonth: this.harvestMonth(),
    harvestYear: this.harvestYear(),
    presentationSegment: this.presentationSegment(),
    packagingSegment: this.packagingSegment(),
  }));

  /** Options narrowed by other selected fields; falls back to static lists until catalog loads. */
  poolNumbers = computed(() => {
    const entries = this.catalog();
    if (!entries.length) return LOT_LOOKUP_POOL_NUMBERS;
    const pools = lookupFacetPools(entries, this.partialSelection());
    return pools.length ? pools : LOT_LOOKUP_POOL_NUMBERS;
  });

  availableHarvestMonths = computed(() => {
    const entries = this.catalog();
    if (!entries.length) return this.harvestMonths;
    const months = lookupFacetHarvestMonths(entries, this.partialSelection());
    return months.length ? months : this.harvestMonths;
  });

  availableHarvestYears = computed(() => {
    const entries = this.catalog();
    if (!entries.length) return this.harvestYears;
    const years = lookupFacetHarvestYears(entries, this.partialSelection());
    return years.length ? years : this.harvestYears;
  });

  presentationSegments = computed(() => {
    const entries = this.catalog();
    if (!entries.length) return [...LOT_LOOKUP_PRESENTATION_SEGMENTS];
    const segs = lookupFacetPresentations(entries, this.partialSelection());
    return segs.length ? segs : [...LOT_LOOKUP_PRESENTATION_SEGMENTS];
  });

  packagingSegments = computed(() => {
    const entries = this.catalog();
    if (!entries.length) return [...LOT_LOOKUP_PACKAGING_SEGMENTS];
    const segs = lookupFacetPackaging(entries, this.partialSelection());
    return segs.length ? segs : [...LOT_LOOKUP_PACKAGING_SEGMENTS];
  });

  previewLotCode = computed(() => {
    if (!this.selectionComplete()) return '';
    return buildLotCodeBaseFromLookup({
      poolNumber: this.poolNumber()!,
      harvestMmyy: harvestMmyyFromParts(this.harvestMonth()!, this.harvestYear()!),
      presentationSegment: this.presentationSegment() as LotLookupPresentationSegment,
      packagingSegment: this.packagingSegment() as LotLookupPackagingSegment,
    });
  });

  selectionComplete = computed(() =>
    isCompleteLookupSelection({
      poolNumber: this.poolNumber(),
      harvestMonth: this.harvestMonth(),
      harvestYear: this.harvestYear(),
      presentationSegment: this.presentationSegment(),
      packagingSegment: this.packagingSegment(),
    }),
  );

  needsVariantPick = computed(
    () => this.matchedLotCodes().length > 1 && !this.selectedLotCode(),
  );

  canSubmit = computed(
    () =>
      this.selectionComplete() &&
      !this.resolving() &&
      !this.needsVariantPick() &&
      (this.matchedLotCodes().length <= 1 || !!this.selectedLotCode()),
  );

  formProgressPercent = computed(() => {
    let n = 0;
    if (this.poolNumber() != null) n++;
    if (this.harvestMonth() != null && this.harvestYear() != null) n++;
    if (this.presentationSegment() !== '') n++;
    if (this.packagingSegment() !== '') n++;
    if (this.selectionComplete()) n++;
    return Math.round((n / 5) * 100);
  });

  progressMessageKey = computed(() => {
    if (this.selectionComplete()) return 'traceLookup.progressReady';
    if (this.formProgressPercent() >= 60) return 'traceLookup.progressAlmost';
    if (this.formProgressPercent() >= 20) return 'traceLookup.progressGoing';
    return 'traceLookup.progressStart';
  });

  isFormStepDone(stepId: 'pool' | 'harvest' | 'presentation' | 'packaging'): boolean {
    switch (stepId) {
      case 'pool':
        return this.poolNumber() != null;
      case 'harvest':
        return this.harvestMonth() != null && this.harvestYear() != null;
      case 'presentation':
        return this.presentationSegment() !== '';
      case 'packaging':
        return this.packagingSegment() !== '';
      default:
        return false;
    }
  }

  isFormStepActive(stepId: 'pool' | 'harvest' | 'presentation' | 'packaging'): boolean {
    if (this.isFormStepDone(stepId)) return false;
    switch (stepId) {
      case 'pool':
        return true;
      case 'harvest':
        return this.poolNumber() != null;
      case 'presentation':
        return (
          this.poolNumber() != null &&
          this.harvestMonth() != null &&
          this.harvestYear() != null
        );
      case 'packaging':
        return this.presentationSegment() !== '';
      default:
        return false;
    }
  }

  monthLabel(month: number): string {
    const key = `traceLookup.monthNames.${month}`;
    const out = this.transloco.translate(key);
    return out === key ? String(month) : out;
  }

  async ngOnInit(): Promise<void> {
    this.destroyRef.onDestroy(() => {
      if (this.autoResolveTimer != null) {
        clearTimeout(this.autoResolveTimer);
      }
    });

    try {
      const res = await firstValueFrom(this.publicTrace.getLookupCatalog());
      this.catalog.set((res.entries ?? []) as LookupCatalogEntry[]);
    } catch {
      this.catalog.set([]);
    }
  }

  onPoolChange(value: number | null): void {
    this.poolNumber.set(value);
    this.clearDownstreamFrom('pool');
    this.onSegmentChange();
  }

  onHarvestMonthChange(value: number | null): void {
    this.harvestMonth.set(value);
    this.clearDownstreamFrom('harvest');
    this.onSegmentChange();
  }

  onHarvestYearChange(value: number | null): void {
    this.harvestYear.set(value);
    this.clearDownstreamFrom('harvest');
    this.onSegmentChange();
  }

  onPresentationChange(value: LotLookupPresentationSegment | ''): void {
    this.presentationSegment.set(value);
    this.clearDownstreamFrom('presentation');
    this.onSegmentChange();
  }

  onPackagingChange(value: LotLookupPackagingSegment | ''): void {
    this.packagingSegment.set(value);
    this.onSegmentChange();
  }

  private clearDownstreamFrom(
    from: 'pool' | 'harvest' | 'presentation',
  ): void {
    const entries = this.catalog();
    if (!entries.length) {
      if (from === 'pool') {
        this.harvestMonth.set(null);
        this.harvestYear.set(null);
        this.presentationSegment.set('');
        this.packagingSegment.set('');
      } else if (from === 'harvest') {
        this.presentationSegment.set('');
        this.packagingSegment.set('');
      } else {
        this.packagingSegment.set('');
      }
      return;
    }

    const snap = (): LookupPartialSelection => ({
      poolNumber: this.poolNumber(),
      harvestMonth: this.harvestMonth(),
      harvestYear: this.harvestYear(),
      presentationSegment: this.presentationSegment(),
      packagingSegment: this.packagingSegment(),
    });

    const prune = (): void => {
      const sel = snap();
      if (this.harvestMonth() != null && !lookupFacetHarvestMonths(entries, sel).includes(this.harvestMonth()!)) {
        this.harvestMonth.set(null);
      }
      if (this.harvestYear() != null && !lookupFacetHarvestYears(entries, sel).includes(this.harvestYear()!)) {
        this.harvestYear.set(null);
      }
      const pres = this.presentationSegment();
      if (pres !== '' && !lookupFacetPresentations(entries, sel).includes(pres)) {
        this.presentationSegment.set('');
      }
      const pkg = this.packagingSegment();
      if (pkg !== '' && !lookupFacetPackaging(entries, sel).includes(pkg)) {
        this.packagingSegment.set('');
      }
    };

    if (from === 'pool') {
      this.harvestMonth.set(null);
      this.harvestYear.set(null);
      this.presentationSegment.set('');
      this.packagingSegment.set('');
      return;
    }
    if (from === 'harvest') {
      this.presentationSegment.set('');
      this.packagingSegment.set('');
      prune();
      return;
    }
    this.packagingSegment.set('');
    prune();
  }

  onSegmentChange(): void {
    this.matchedLotCodes.set([]);
    this.selectedLotCode.set('');
    this.resolveError.set(false);
    this.maryFeedback.set('none');
    this.queueAutoResolve();
  }

  onVariantChange(code: string): void {
    this.selectedLotCode.set(code);
    this.resolveError.set(false);
    this.maryFeedback.set('none');
    this.queueAutoResolve();
  }

  private queueAutoResolve(): void {
    if (this.autoResolveTimer != null) {
      clearTimeout(this.autoResolveTimer);
    }
    this.autoResolveTimer = setTimeout(() => {
      this.autoResolveTimer = null;
      void this.tryAutoResolve();
    }, AUTO_RESOLVE_DEBOUNCE_MS);
  }

  private async tryAutoResolve(): Promise<void> {
    if (this.resolving()) return;

    const codes = this.matchedLotCodes();
    const picked = this.selectedLotCode();
    if (
      this.selectionComplete() &&
      codes.length > 1 &&
      picked &&
      codes.includes(picked)
    ) {
      await this.navigateToLot(picked);
      return;
    }

    if (!this.canSubmit()) return;
    await this.resolveAndNavigate();
  }

  private async presentFoundAndNavigate(target: string): Promise<void> {
    this.maryFeedback.set('found');
    await this.delay(MARY_FOUND_NAV_DELAY_MS);
    await this.router.navigate(['/trace', target]);
  }

  private async navigateToLot(target: string): Promise<void> {
    this.resolving.set(true);
    this.resolveError.set(false);
    try {
      await this.presentFoundAndNavigate(target);
    } finally {
      this.resolving.set(false);
    }
  }

  private async resolveAndNavigate(): Promise<void> {
    if (!this.selectionComplete() || this.resolving()) return;

    this.resolving.set(true);
    this.resolveError.set(false);
    this.maryFeedback.set('searching');

    const poolNumber = this.poolNumber()!;
    const harvestMmyy = harvestMmyyFromParts(this.harvestMonth()!, this.harvestYear()!);
    const presentationSegment = this.presentationSegment() as LotLookupPresentationSegment;
    const packagingSegment = this.packagingSegment() as LotLookupPackagingSegment;

    try {
      const res = await firstValueFrom(
        this.publicTrace.resolveLotCodes({
          poolNumber,
          harvestMmyy,
          presentationSegment,
          packagingSegment,
        }),
      );
      const codes = res.lotCodes ?? [];
      this.matchedLotCodes.set(codes);

      if (codes.length === 0) {
        this.resolveError.set(true);
        this.maryFeedback.set('notFound');
        return;
      }

      if (codes.length > 1 && !this.selectedLotCode()) {
        this.maryFeedback.set('pickVariant');
        return;
      }

      const target =
        codes.length === 1 ? codes[0] : this.selectedLotCode();
      if (!target || !codes.includes(target)) {
        this.maryFeedback.set('pickVariant');
        return;
      }

      await this.presentFoundAndNavigate(target);
    } catch {
      this.resolveError.set(true);
      this.maryFeedback.set('notFound');
    } finally {
      this.resolving.set(false);
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  useExample(): void {
    this.poolNumber.set(1);
    this.harvestMonth.set(7);
    this.harvestYear.set(2026);
    this.presentationSegment.set('PD');
    this.packagingSegment.set('IQF');
    this.onSegmentChange();
  }

  private buildHarvestYearOptions(): number[] {
    const current = new Date().getFullYear();
    const years: number[] = [];
    for (let y = current - 5; y <= current + 2; y++) {
      years.push(y);
    }
    return years;
  }
}