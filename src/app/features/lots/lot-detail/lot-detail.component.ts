import {
  Component,
  Input,
  OnInit,
  inject,
  signal,
  ChangeDetectionStrategy,
  DestroyRef,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { DatePipe, DecimalPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  LotsAdminService,
  type LotSummary,
  type LotRestaurantLinkRow,
} from '../services/lots.service';
import {
  RestaurantsService,
  type RestaurantListItem,
} from '../../restaurants/services/restaurants.service';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { QrPdfDownloadComponent } from '../../../shared/components/qr-pdf-download/qr-pdf-download.component';
import { RetailLabelPdfDownloadComponent } from '../../../shared/components/retail-label-pdf-download/retail-label-pdf-download.component';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../auth/services/auth.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import {
  PUBLIC_VISIBILITY_FIELD_META,
  type PublicVisibilityKey,
  resolvePublicVisibility,
} from '../../../core/config/public-visibility';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDialog } from '@angular/material/dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LotTraceTimelineComponent } from '../../traceability/lot-trace-timeline/lot-trace-timeline.component';
import { TraceReportPdfDownloadComponent } from '../../../shared/components/trace-report-pdf-download/trace-report-pdf-download.component';
import { TraceabilityService } from '../../traceability/services/traceability.service';
import type { TraceabilityEvent } from '../../../core/models/traceability.model';

const PRESENTATION_LABELS: Record<string, string | undefined> = {
  SHELL_ON: 'Shell On', BUTTERFLY: 'Butterfly',
  PD_TAIL_OFF: 'P&D Tail Off', PD_TAIL_ON: 'P&D Tail On',
};
const PACKAGING_LABELS: Record<string, string | undefined> = {
  IQF: 'IQF', CAJAS: 'Cajas',
};
const SIZE_LABELS: Record<string, string | undefined> = {
  S16_20: '16/20', S21_25: '21/25', S26_30: '26/30',
  S31_35: '31/35', S36_40: '36/40', S41_50: '41/50',
};

@Component({
  selector: 'app-lot-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TranslocoPipe,
    DatePipe,
    DecimalPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatSlideToggleModule,
    MatExpansionModule,
    MatSelectModule,
    MatFormFieldModule,
    PageHeaderComponent,
    QrPdfDownloadComponent,
    RetailLabelPdfDownloadComponent,
    LotTraceTimelineComponent,
    TraceReportPdfDownloadComponent,
  ],
  templateUrl: './lot-detail.component.html',
  styleUrl: './lot-detail.component.scss',
})
export class LotDetailComponent implements OnInit {
  @Input() id!: string;

  private lotsService = inject(LotsAdminService);
  private traceabilityService = inject(TraceabilityService);
  private router = inject(Router);
  private dialog = inject(MatDialog);
  private destroyRef = inject(DestroyRef);
  private restaurantsService = inject(RestaurantsService);
  private auth = inject(AuthService);
  private snackbar = inject(SnackbarService);
  private transloco = inject(TranslocoService);

  isLoading = signal(true);
  lot = signal<LotSummary | null>(null);
  qrDataUrl = signal<string | null>(null);
  isSavingVis = signal(false);
  historyEvents = signal<TraceabilityEvent[]>([]);
  historyLoading = signal(false);
  /** Colapsado por defecto para que la ficha del lote quede visible sin scroll largo. */
  traceHistoryExpanded = signal(false);

  lotRestaurantLinks = signal<LotRestaurantLinkRow[]>([]);
  restaurantOptions = signal<RestaurantListItem[]>([]);
  selectedRestaurantId = signal<string>('');
  linkBusy = signal(false);

  readonly isAdmin = this.auth.isAdmin;
  readonly visibilityFields = PUBLIC_VISIBILITY_FIELD_META;
  vis = signal<Record<PublicVisibilityKey, boolean>>(
    resolvePublicVisibility(null),
  );

  readonly presentationLabels = PRESENTATION_LABELS;
  readonly packagingLabels = PACKAGING_LABELS;
  readonly sizeLabels = SIZE_LABELS;

  publicTraceUrl = (lotCode: string) =>
    `${window.location.origin}/trace/${lotCode}`;

  traceLookupUrl = () => `${window.location.origin}/trace`;

  menuTraceUrlForRestaurant = (slug: string) =>
    `${window.location.origin}/trace/restaurant/${encodeURIComponent(slug)}`;

  ngOnInit(): void {
    let prevPath = this.normalizeRouterPath(this.router.url);

    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        const currentPath = this.normalizeRouterPath(this.router.url);
        const fromEventEdit = /\/traceability\/events\/[^/]+\/edit$/.test(prevPath);
        const onThisLot = currentPath === `/lots/${this.id}`;
        if (fromEventEdit && onThisLot) {
          this.reloadLotAndTimelineAfterTraceEdit();
        }
        prevPath = currentPath;
      });

    this.lotsService.getById(this.id).subscribe({
      next: (res) => {
        this.lot.set(res.data);
        this.vis.set(resolvePublicVisibility(res.data.publicVisibility));
        // Load QR preview as data URL via the PNG endpoint
        this.loadQrPreview();
        this.loadHistory(res.data.lotCode, res.data);
        this.loadLotRestaurants();
        this.loadRestaurantDirectory();
        this.isLoading.set(false);
        prevPath = this.normalizeRouterPath(this.router.url);
      },
      error: () => this.isLoading.set(false),
    });
  }

  private normalizeRouterPath(url: string): string {
    const path = url.split('?')[0]?.split('#')[0] ?? '';
    return path.startsWith('/') ? path : `/${path}`;
  }

  /** Refresca lote (incl. disponibilidad) e historial tras editar un evento y volver con returnUrl. */
  private reloadLotAndTimelineAfterTraceEdit(): void {
    this.lotsService.getById(this.id).subscribe({
      next: (res) => {
        this.lot.set(res.data);
        this.vis.set(resolvePublicVisibility(res.data.publicVisibility));
        this.loadQrPreview();
        this.loadHistory(res.data.lotCode, res.data);
      },
      error: () => {},
    });
  }

  private loadLotRestaurants(): void {
    this.lotsService.listLotRestaurants(this.id).subscribe({
      next: (res) => this.lotRestaurantLinks.set(res.data),
      error: () => this.lotRestaurantLinks.set([]),
    });
  }

  private loadRestaurantDirectory(): void {
    this.restaurantsService.getAll(1, 500).subscribe({
      next: (res) => this.restaurantOptions.set(res.data.items),
      error: () => this.restaurantOptions.set([]),
    });
  }

  linkSelectedRestaurant(): void {
    const rid = this.selectedRestaurantId().trim();
    if (!rid) return;
    this.linkBusy.set(true);
    this.lotsService.linkRestaurantToLot(this.id, rid).subscribe({
      next: () => {
        this.snackbar.success(this.transloco.translate('lots.restaurantLinked'));
        this.selectedRestaurantId.set('');
        this.loadLotRestaurants();
        this.linkBusy.set(false);
      },
      error: () => this.linkBusy.set(false),
    });
  }

  unlinkRestaurant(row: LotRestaurantLinkRow): void {
    this.lotsService.unlinkRestaurantFromLot(this.id, row.restaurantId).subscribe({
      next: () => {
        this.snackbar.success(this.transloco.translate('lots.restaurantUnlinked'));
        this.loadLotRestaurants();
      },
    });
  }

  downloadRestaurantMenuQr(dataUrl: string, slug: string): void {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `menu-qr-${slug}.png`;
    link.click();
  }

  private loadHistory(lotCode: string, lot: LotSummary): void {
    this.historyLoading.set(true);
    this.lotsService.getHistory(lotCode).subscribe({
      next: (res) => {
        const mapped = (res.data.events as TraceabilityEvent[]).map((e) => ({
          ...e,
          productId: lot.product.id,
          lotCode: lot.lotCode,
          timestamp:
            typeof e.timestamp === 'string'
              ? e.timestamp
              : (e.timestamp as unknown as Date).toISOString?.() ?? String(e.timestamp),
        }));
        this.historyEvents.set(mapped);
        this.historyLoading.set(false);
      },
      error: () => {
        this.historyEvents.set([]);
        this.historyLoading.set(false);
      },
    });
  }

  registerEventQuery(): Record<string, string> {
    return { lotId: this.id, returnUrl: `/lots/${this.id}` };
  }

  private loadQrPreview(): void {
    const url = `${environment.apiBase}/public/trace/qr`;
    fetch(url)
      .then((r) => r.blob())
      .then((blob) => {
        this.qrDataUrl.set(URL.createObjectURL(blob));
      })
      .catch(() => {});
  }

  onVisibilityToggle(key: PublicVisibilityKey, checked: boolean): void {
    this.vis.update((s) => ({ ...s, [key]: checked }));
  }

  onTraceHistoryExpandedChange(expanded: boolean): void {
    this.traceHistoryExpanded.set(expanded);
  }

  savePublicVisibility(): void {
    this.isSavingVis.set(true);
    this.lotsService.patchPublicVisibility(this.id, this.vis()).subscribe({
      next: (res) => {
        this.lot.set(res.data);
        this.vis.set(resolvePublicVisibility(res.data.publicVisibility));
        this.snackbar.success(this.transloco.translate('publicVisibility.saved'));
        this.isSavingVis.set(false);
      },
      error: () => this.isSavingVis.set(false),
    });
  }

  onTraceEdit(e: TraceabilityEvent): void {
    void this.router.navigate(['/traceability/events', e.id, 'edit'], {
      queryParams: { returnUrl: `/lots/${this.id}` },
    });
  }

  onTraceDelete(e: TraceabilityEvent): void {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.transloco.translate('traceability.deleteEventTitle'),
        message: this.transloco.translate('traceability.deleteEventConfirm'),
        confirmLabel: this.transloco.translate('common.delete'),
      },
    });
    ref.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((confirmed) => {
      if (!confirmed) return;
      this.traceabilityService.deleteEvent(e.id).subscribe({
        next: () => {
          this.snackbar.success(this.transloco.translate('form.toast.eventDeleted'));
          this.reloadLotAndTimelineAfterTraceEdit();
        },
      });
    });
  }

  confirmDeleteLot(): void {
    const l = this.lot();
    if (!l) return;
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: this.transloco.translate('lots.deleteTitle'),
        message: this.transloco.translate('lots.deleteConfirm', { lotCode: l.lotCode }),
        confirmLabel: this.transloco.translate('common.delete'),
      },
    });
    ref.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe((confirmed) => {
      if (!confirmed) return;
      this.lotsService.delete(this.id).subscribe({
        next: () => {
          this.snackbar.success(this.transloco.translate('form.toast.lotDeleted'));
          void this.router.navigate(['/lots']);
        },
      });
    });
  }
}
