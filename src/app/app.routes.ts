import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: '/tasks', pathMatch: 'full' },
  { path: 'tasks', loadComponent: () => import('./components/task-list/task-list.component').then(m => m.TaskListComponent) },
  { path: 'tasks/new', loadComponent: () => import('./components/task-form/task-form.component').then(m => m.TaskFormComponent) },
  { path: 'tasks/:id/edit', loadComponent: () => import('./components/task-form/task-form.component').then(m => m.TaskFormComponent) },
  { path: 'users', loadComponent: () => import('./components/user-list/user-list.component').then(m => m.UserListComponent) },
  { path: 'users/new', loadComponent: () => import('./components/user-form/user-form.component').then(m => m.UserFormComponent) },
  { path: 'users/:id/edit', loadComponent: () => import('./components/user-form/user-form.component').then(m => m.UserFormComponent) },
  { path: '**', redirectTo: '/tasks' }
];
