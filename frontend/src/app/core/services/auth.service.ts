import { Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { tap } from "rxjs";
import { User } from "../models/academy.models";

const API = "http://localhost:3000/api";

@Injectable({ providedIn: "root" })
export class AuthService {
  private storedToken = localStorage.getItem("academy-token");
  user = signal<User | null>(
    this.storedToken
      ? JSON.parse(localStorage.getItem("academy-user") || "null")
      : null,
  );

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http
      .post<{ token: string; user: User }>(`${API}/auth/login`, {
        email,
        password,
      })
      .pipe(
        tap((r) => {
          localStorage.setItem("academy-token", r.token);
          localStorage.setItem("academy-user", JSON.stringify(r.user));
          this.user.set(r.user);
        }),
      );
  }

  register(data: {
    name: string;
    email: string;
    password: string;
    department?: string;
  }) {
    return this.http.post<{ message: string; email: string }>(
      `${API}/auth/register`,
      data,
    );
  }

  verifyEmail(token: string) {
    return this.http.post<{ message: string }>(`${API}/auth/verify-email`, {
      token,
    });
  }

  resendVerification(email: string) {
    return this.http.post<{ message: string }>(
      `${API}/auth/resend-verification`,
      { email },
    );
  }

  logout() {
    localStorage.removeItem("academy-token");
    localStorage.removeItem("academy-user");
    this.user.set(null);
  }
}
