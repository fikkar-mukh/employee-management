import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'employees', canActivate: [authGuard], loadComponent: () => import('./pages/employee-list/employee-list.component').then(m => m.EmployeeListComponent) },
  { path: 'employees/new', canActivate: [authGuard], loadComponent: () => import('./pages/add-employee/add-employee.component').then(m => m.AddEmployeeComponent) },
  { path: 'employees/:id', canActivate: [authGuard], loadComponent: () => import('./pages/employee-detail/employee-detail.component').then(m => m.EmployeeDetailComponent) },
  { path: '', pathMatch: 'full', redirectTo: 'employees' },
  { path: '**', redirectTo: 'employees' }
];
