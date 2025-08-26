import { Routes } from '@angular/router';
import { LoginComponent } from './features/login/login.component';
import { KanbanComponent } from './features/kanban/kanban.component';
import { FileUploadComponent } from './features/file-upload/file-upload.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { ProgressComponent } from './features/progress/progress.component';
import { AdminManagementComponent } from './features/admin-management/admin-management.component';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'kanban', component: KanbanComponent, canActivate: [AuthGuard] },
  { path: 'file-upload', component: FileUploadComponent, canActivate: [AuthGuard] },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Mentor', 'Admin'] } },
  { path: 'progress', component: ProgressComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Mentor', 'Admin'] } },
  { path: 'admin-management', component: AdminManagementComponent, canActivate: [AuthGuard, RoleGuard], data: { roles: ['Admin'] } },
  { path: '**', redirectTo: '/login' }, // Handle unknown routes
];