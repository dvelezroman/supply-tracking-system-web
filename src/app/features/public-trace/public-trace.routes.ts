import { Routes } from '@angular/router';

export const PUBLIC_TRACE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./trace-lookup.component').then((m) => m.TraceLookupComponent),
    data: { seo: { profile: 'traceLookup' } },
  },
  {
    path: 'restaurant/:slug',
    data: { seo: { robots: 'noindex,nofollow' } },
    loadComponent: () =>
      import('./public-trace.component').then((m) => m.PublicTraceComponent),
  },
  {
    path: ':lotCode',
    data: { seo: { robots: 'noindex,nofollow' } },
    loadComponent: () =>
      import('./public-trace.component').then((m) => m.PublicTraceComponent),
  },
];
