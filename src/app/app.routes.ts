import { Routes } from '@angular/router';

import { DashboardLayout } from './layout/dashboard-layout/dashboard-layout';

import { Login } from './features/auth/login/login';

import { authGuard } from './core/guards/auth.guard';

import { adminGuard } from './core/guards/admin.guard';

import { unsavedChangesGuard } from './core/guards/unsaved-changes.guard';

export const routes: Routes = [

  {
    path: 'login',
    component: Login
  },

  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register')
        .then(m => m.Register)
  },

  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forgot-password/forgot-password')
        .then(m => m.ForgotPassword)
  },

  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password')
        .then(m => m.ResetPassword)
  },
  {
    path: 'change-password',
    loadComponent: () =>
      import('./features/auth/change-password/change-password')
        .then(m => m.ChangePassword)
  },

  {
    path: '',
    component: DashboardLayout,
    canActivate: [authGuard],
    children: [

      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },

      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard')
            .then(m => m.Dashboard)
      },

      {
        path: 'products/add',
        loadComponent: () =>
          import('./features/products/add-product/add-product')
            .then(m => m.AddProduct),
        canDeactivate: [unsavedChangesGuard]
      },

      {
        path: 'products/edit/:id',
        loadComponent: () =>
          import('./features/products/edit-product/edit-product')
            .then(m => m.EditProduct)
      },

      {
        path: 'products/:id',
        loadComponent: () =>
          import('./features/products/product-details/product-details')
            .then(m => m.ProductDetails)
      },

      {
        path: 'products',
        loadComponent: () =>
          import('./features/products/products')
            .then(m => m.Products)
      },

      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories')
            .then(m => m.Categories)
      },

      {
        path: 'brands',
        loadComponent: () =>
          import('./features/brands/brands')
            .then(m => m.Brands)
      },

      {
        path: 'suppliers',
        loadComponent: () =>
          import('./features/suppliers/suppliers')
            .then(m => m.Suppliers)
      },

      {
        path: 'inventory',
        loadComponent: () =>
          import('./features/inventory/inventory')
            .then(m => m.Inventory),
        canActivate: [adminGuard]
      },

      {
        path: 'audit-logs',
        loadComponent: () =>
          import('./features/audit-logs/audit-logs')
            .then(m => m.AuditLogs),
        canActivate: [adminGuard]
      }

    ]
  },

  {
    path: '**',
    loadComponent: () =>
      import('./shared/not-found/not-found')
        .then(m => m.NotFound)
  },

];