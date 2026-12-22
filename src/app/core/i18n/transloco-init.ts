import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { defaultIfEmpty, skip } from 'rxjs/operators';
import {
  LEGACY_LANG_STORAGE_KEY,
  PREF_LANG_COOKIE,
} from '../preferences/preference-cookies';
import { getCookie, setCookie } from '../utils/cookie.util';

function readInitialLang(): 'es' | 'en' {
  const fromCookie = getCookie(PREF_LANG_COOKIE);
  if (fromCookie === 'es' || fromCookie === 'en') {
    return fromCookie;
  }
  if (typeof localStorage !== 'undefined') {
    const legacy = localStorage.getItem(LEGACY_LANG_STORAGE_KEY);
    if (legacy === 'es' || legacy === 'en') {
      setCookie(PREF_LANG_COOKIE, legacy);
      localStorage.removeItem(LEGACY_LANG_STORAGE_KEY);
      return legacy;
    }
  }
  return 'es';
}

function loadLang(transloco: TranslocoService, lang: string): Promise<unknown> {
  return firstValueFrom(transloco.load(lang).pipe(defaultIfEmpty({})));
}

export function translocoAppInit(
  transloco: TranslocoService,
  platformId: object,
): () => Promise<void> {
  return async () => {
    const initial = readInitialLang();
    transloco.setActiveLang(initial);
    setCookie(PREF_LANG_COOKIE, transloco.getActiveLang());

    const secondary = initial === 'es' ? 'en' : 'es';
  const tasks = [loadLang(transloco, initial)];
    if (isPlatformBrowser(platformId)) {
      tasks.push(loadLang(transloco, secondary));
    }
    await Promise.all(tasks);

    if (typeof document !== 'undefined') {
      document.documentElement.lang = transloco.getActiveLang();
    }

    if (!isPlatformBrowser(platformId)) {
      return;
    }

    transloco.langChanges$.pipe(skip(1)).subscribe((lang) => {
      setCookie(PREF_LANG_COOKIE, lang);
      document.documentElement.lang = lang;
      transloco.load(lang).subscribe();
    });
  };
}
