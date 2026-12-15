import { Routes } from "@angular/router";
import {
  academyOnlyGuard,
  authenticatedGuard,
  employeeOnlyGuard,
} from "./core/guards/auth.guards";
import { AcademyDashboardComponent } from "./features/academy/dashboard/academy-dashboard.component";
import { LoginComponent } from "./features/auth/login/login.component";
import { RegisterComponent } from "./features/auth/register/register.component";
import { VerifyEmailComponent } from "./features/auth/verify-email/verify-email.component";
import { EmployeeDashboardComponent } from "./features/employee/dashboard/employee-dashboard.component";

export const routes: Routes = [
  { path: "login", component: LoginComponent },
  { path: "registrazione", component: RegisterComponent },
  { path: "conferma-email", component: VerifyEmailComponent },
  {
    path: "dipendente",
    component: EmployeeDashboardComponent,
    canActivate: [authenticatedGuard, employeeOnlyGuard],
  },
  {
    path: "academy",
    component: AcademyDashboardComponent,
    canActivate: [authenticatedGuard, academyOnlyGuard],
  },
  { path: "", pathMatch: "full", redirectTo: "login" },
  { path: "**", redirectTo: "login" },
];
