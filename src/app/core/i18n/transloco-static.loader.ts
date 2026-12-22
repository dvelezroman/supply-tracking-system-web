import { Injectable } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import en from '../../../assets/i18n/en.json';
import es from '../../../assets/i18n/es.json';

const BUNDLED: Record<string, Translation> = {
  es: es as Translation,
  en: en as Translation,
};

/** Bundled translations — works in browser and during prerender (no HTTP for /assets). */
@Injectable({ providedIn: 'root' })
export class TranslocoStaticLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Translation> {
    return of(BUNDLED[lang] ?? BUNDLED['es']);
  }
}