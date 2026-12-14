import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { ProductsComponent } from './pages/products.component';
import { AboutComponent } from './pages/about.component';
import { ContactComponent } from './pages/contact.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Lav Tech — Security & Surveillance' },
  { path: 'products', component: ProductsComponent, title: 'Products | Lav Tech' },
  { path: 'about', component: AboutComponent, title: 'About Us | Lav Tech' },
  { path: 'contact', component: ContactComponent, title: 'Contact | Lav Tech' },
  {
    path: 'ram',
    loadComponent: () => import('./pages/ram-dashboard.component').then((m) => m.RamDashboardComponent),
    title: 'RAM Admin Console | Lav Tech',
  },
  { path: 'admin', redirectTo: 'ram', pathMatch: 'full' },
  { path: 'admin/inquiries', redirectTo: 'ram', pathMatch: 'full' },
  { path: '**', redirectTo: '' },
];
