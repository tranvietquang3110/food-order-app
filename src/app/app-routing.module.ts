import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LayoutComponent } from './core/layout/layout.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutComponent,
    children: [
      // redirect root -> /home
      { path: '', redirectTo: 'home', pathMatch: 'full' },

      // /home -> lazy HomeModule
      {
        path: 'home',
        loadChildren: () =>
          import('./features/home/home.module').then((m) => m.HomeModule),
      },

      // /share/:orderId -> dùng lại HomeModule
      {
        path: 'orders/share/:orderId',
        loadChildren: () =>
          import('./features/home/home.module').then((m) => m.HomeModule),
        data: { isShare: true },
      },
    ],
  },

  // fallback
  { path: '**', redirectTo: '/home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
