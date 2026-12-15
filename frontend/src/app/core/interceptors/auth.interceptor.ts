import { HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";
import { AuthService } from "../services/auth.service";

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = localStorage.getItem("academy-token");

  return next(
    token
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request,
  ).pipe(
    catchError((error) => {
      // Sessione scaduta o token non più valido: pulisce lo stato locale e riporta al login invece di lasciare una dashboard vuota.
      if (
        error.status === 401 &&
        token &&
        !request.url.includes("/auth/login")
      ) {
        auth.logout();
        router.navigateByUrl("/login");
      }
      return throwError(() => error);
    }),
  );
};
