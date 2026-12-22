import { registerLocaleData } from '@angular/common';
import localeEn from '@angular/common/locales/en';
import localeEsEc from '@angular/common/locales/es-EC';

let registered = false;

/** Register locale data for date/number pipes (browser + SSR). */
export function registerAppLocales(): void {
  if (registered) return;
  registerLocaleData(localeEsEc);
  registerLocaleData(localeEn);
  registered = true;
}