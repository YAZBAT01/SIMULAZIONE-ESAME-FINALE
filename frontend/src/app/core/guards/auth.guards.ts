import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";
import { AuthService } from "../services/auth.service";

export const authenticatedGuard: CanActivateFn = () =>
  inject(AuthService).user() ? true : inject(Router).createUrlTree(["/login"]);

export const employeeOnlyGuard: CanActivateFn = () =>
  inject(AuthService).user()?.role === "EMPLOYEE"
    ? true
    : inject(Router).createUrlTree(["/login"]);

export const academyOnlyGuard: CanActivateFn = () =>
  inject(AuthService).user()?.role === "ACADEMY"
    ? true
    : inject(Router).createUrlTree(["/login"]);
