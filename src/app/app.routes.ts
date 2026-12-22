import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { defaultEntryGuard } from './core/guards/default-entry.guard';
import { guestGuard } from './core/guards/guest.guard';
import { MainShellComponent } from './layout/main-shell/main-shell.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [defaultEntryGuard],
    loadComponent: () =>
      import('./features/landing/landing.component').then(
        (m) => m.LandingComponent,
      ),
    data: {
      seo: { profile: 'landing', structuredData: 'landing' },
    },
  },

  {
    path: 'trace',
    loadChildren: () =>
      import('./features/public-trace/public-trace.routes').then(
        (m) => m.PUBLIC_TRACE_ROUTES,
      ),
  },

  {
    path: 'auth',
    canActivate: [guestGuard],
    data: { seo: { robots: 'noindex,nofollow' } },
    loadChildren: () =>
      import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },

  {
    path: 'tienda',
    loadChildren: () =>
      import('./features/marketplace/store/marketplace.store.routes').then(
        (m) => m.MARKETPLACE_STORE_ROUTES,
      ),
  },

  {
    path: 'recetas',
    loadChildren: () =>
      import('./features/recipes/public/recipes.public.routes').then(
        (m) => m.RECIPES_PUBLIC_ROUTES,
      ),
  },

  {
    path: '',
    component: MainShellComponent,
    canActivate: [authGuard],
    data: { seo: { robots: 'noindex,nofollow' } },
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'products',
        loadChildren: () =>
          import('./features/products/products.routes').then(
            (m) => m.PRODUCTS_ROUTES,
          ),
      },
      {
        path: 'marketplace',
        loadChildren: () =>
          import('./features/marketplace/admin/marketplace.admin.routes').then(
            (m) => m.MARKETPLACE_ADMIN_ROUTES,
          ),
      },
      {
        path: 'recipes',
        loadChildren: () =>
          import('./features/recipes/admin/recipes.admin.routes').then(
            (m) => m.RECIPES_ADMIN_ROUTES,
          ),
      },
      {
        path: 'actors',
        loadChildren: () =>
          import('./features/actors/actors.routes').then(
            (m) => m.ACTORS_ROUTES,
          ),
      },
      {
        path: 'restaurants',
        loadChildren: () =>
          import('./features/restaurants/restaurants.routes').then(
            (m) => m.RESTAURANTS_ROUTES,
          ),
      },
      {
        path: 'lots',
        loadChildren: () =>
          import('./features/lots/lots.routes').then((m) => m.LOTS_ROUTES),
      },
      {
        path: 'traceability',
        loadChildren: () =>
          import('./features/traceability/traceability.routes').then(
            (m) => m.TRACEABILITY_ROUTES,
          ),
      },
      {
        path: 'users',
        loadChildren: () =>
          import('./features/users/users.routes').then((m) => m.USERS_ROUTES),
      },
    ],
  },

  { path: '**', redirectTo: '' },
];
