import { Pipe, PipeTransform, inject } from '@angular/core';
import { formatDate } from '@angular/common';
import { TranslocoService } from '@jsverse/transloco';
import { angularLocaleId } from './app-locale';

/**
 * Locale-aware date formatting synced with Transloco active language.
 * Impure so labels update when the user toggles ES/EN.
 */
@Pipe({
  name: 'translocoDate',
  standalone: true,
  pure: false,
})
export class TranslocoDatePipe implements PipeTransform {
  private transloco = inject(TranslocoService);

  transform(
    value: Date | string | number | null | undefined,
    format = 'medium',
    timezone?: string,
  ): string | null {
    if (value == null || value === '') {
      return null;
    }
    const locale = angularLocaleId(this.transloco.getActiveLang());
    try {
      return formatDate(value, format, locale, timezone);
    } catch {
      return null;
    }
  }
}