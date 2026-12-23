import {
  Component,
  Input,
  inject,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { PublicTraceService } from '../../../features/public-trace/services/public-trace.service';
import { SnackbarService } from '../../../core/services/snackbar.service';

@Component({
  selector: 'app-trace-report-pdf-download',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, TranslocoPipe],
  template: `
    <button
      mat-flat-button
      color="primary"
      type="button"
      class="trace-report-pdf-btn"
      [class.trace-report-pdf-btn--block]="block"
      [disabled]="isDownloading() || !canDownload"
      (click)="download()"
    >
      <mat-icon>{{ isDownloading() ? 'hourglass_empty' : 'picture_as_pdf' }}</mat-icon>
      {{ 'publicTrace.print' | transloco }}
    </button>
  `,
  styles: [
    `
      .trace-report-pdf-btn--block {
        width: 100%;
      }
    `,
  ],
})
export class TraceReportPdfDownloadComponent {
  @Input() lotCode?: string | null;
  @Input() restaurantSlug?: string | null;
  /** Full width button (mobile / panel layouts). */
  @Input() block = false;

  private publicTrace = inject(PublicTraceService);
  private transloco = inject(TranslocoService);
  private snackbar = inject(SnackbarService);

  isDownloading = signal(false);

  get canDownload(): boolean {
    return (
      (this.restaurantSlug != null && this.restaurantSlug !== '') ||
      (this.lotCode != null && this.lotCode !== '')
    );
  }

  download(): void {
    if (!this.canDownload || this.isDownloading()) return;
    const lang = this.transloco.getActiveLang() === 'en' ? 'en' : 'es';
    const req =
      this.restaurantSlug != null && this.restaurantSlug !== ''
        ? this.publicTrace.downloadTracePdfByRestaurant(this.restaurantSlug, lang)
        : this.lotCode != null && this.lotCode !== ''
          ? this.publicTrace.downloadTracePdf(this.lotCode, lang)
          : null;
    if (!req) return;

    this.isDownloading.set(true);
    req.subscribe({
      next: (blob) => {
        const code = this.lotCode ?? this.restaurantSlug ?? 'lote';
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = `trazabilidad-${code}.pdf`;
        link.click();
        URL.revokeObjectURL(objectUrl);
        this.isDownloading.set(false);
        this.snackbar.success(this.transloco.translate('publicTrace.printPdfSuccess'));
      },
      error: () => {
        this.isDownloading.set(false);
        this.snackbar.error(this.transloco.translate('errors.pdfDownloadFailed'));
      },
    });
  }
}