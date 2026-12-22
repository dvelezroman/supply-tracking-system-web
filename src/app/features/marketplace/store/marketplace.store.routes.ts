import { Routes } from '@angular/router';

export const MARKETPLACE_STORE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./store-shell/store-shell.component').then(
        (m) => m.StoreShellComponent,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./store-catalog/store-catalog.component').then(
            (m) => m.StoreCatalogComponent,
          ),
        data: { seo: { profile: 'storeCatalog' } },
      },
      {
        path: 'carrito',
        data: { seo: { robots: 'noindex,nofollow' } },
        loadComponent: () =>
          import('./store-cart/store-cart.component').then(
            (m) => m.StoreCartComponent,
          ),
      },
      {
        path: 'checkout',
        data: { seo: { robots: 'noindex,nofollow' } },
        loadComponent: () =>
          import('./store-checkout/store-checkout.component').then(
            (m) => m.StoreCheckoutComponent,
          ),
      },
      {
        path: 'pago/resultado',
        data: { seo: { robots: 'noindex,nofollow' } },
        loadComponent: () =>
          import('./store-payphone-return/store-payphone-return.component').then(
            (m) => m.StorePayphoneReturnComponent,
          ),
      },
      {
        path: 'paypal/mock',
        data: { seo: { robots: 'noindex,nofollow' } },
        loadComponent: () =>
          import('./store-paypal-mock/store-paypal-mock.component').then(
            (m) => m.StorePaypalMockComponent,
          ),
      },
      {
        path: 'pedido/:orderNumber/pago',
        data: { seo: { robots: 'noindex,nofollow' } },
        loadComponent: () =>
          import('./store-paypal-return/store-paypal-return.component').then(
            (m) => m.StorePaypalReturnComponent,
          ),
      },
      {
        path: 'pedido/:orderNumber',
        data: { seo: { robots: 'noindex,nofollow' } },
        loadComponent: () =>
          import('./store-order-confirmation/store-order-confirmation.component').then(
            (m) => m.StoreOrderConfirmationComponent,
          ),
      },
      {
        path: ':slug',
        loadComponent: () =>
          import('./store-product-detail/store-product-detail.component').then(
            (m) => m.StoreProductDetailComponent,
          ),
      },
    ],
  },
];
