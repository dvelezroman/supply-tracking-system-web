/** BCP 47 locale for Angular `formatDate` / `DatePipe` from Transloco lang id. */
export function angularLocaleId(translocoLang: string): string {
  return translocoLang === 'en' ? 'en-US' : 'es-EC';
}