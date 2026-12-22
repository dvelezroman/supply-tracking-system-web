import { APP_INITIALIZER, ApplicationConfig, LOCALE_ID, PLATFORM_ID, isDevMode } from '@angular/core';
import { registerAppLocales } from './core/i18n/register-app-locales';
import {
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import {
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideTransloco } from '@jsverse/transloco';
import { TranslocoService } from '@jsverse/transloco';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { TranslocoStaticLoader } from './core/i18n/transloco-static.loader';
import { translocoAppInit } from './core/i18n/transloco-init';
import { seoAppInit } from './core/seo/seo-init';
import { SeoCoordinatorService } from './core/seo/seo-coordinator.service';
import { ThemeService } from './core/services/theme.service';
import { themeAppInit } from './core/theme/theme-init';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslocoPaginatorIntl } from './core/i18n/transloco-paginator-intl';
import { provideServiceWorker } from '@angular/service-worker';
import { provideClientHydration } from '@angular/platform-browser';

registerAppLocales();

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'es-EC' },
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideAnimations(),
    provideTransloco({
        config: {
            availableLangs: ['es', 'en'],
            defaultLang: 'es',
            fallbackLang: 'en',
            reRenderOnLangChange: true,
            prodMode: !isDevMode(),
        },
        loader: TranslocoStaticLoader,
    }),
    { provide: MatPaginatorIntl, useClass: TranslocoPaginatorIntl },
    {
        provide: APP_INITIALIZER,
        useFactory: translocoAppInit,
        deps: [TranslocoService, PLATFORM_ID],
        multi: true,
    },
    {
        provide: APP_INITIALIZER,
        useFactory: themeAppInit,
        deps: [ThemeService],
        multi: true,
    },
    {
        provide: APP_INITIALIZER,
        useFactory: seoAppInit,
        deps: [SeoCoordinatorService],
        multi: true,
    },
    provideServiceWorker('ngsw-worker.js', {
        enabled: !isDevMode(),
        registrationStrategy: 'registerWhenStable:30000'
    }), provideClientHydration()
],
};
