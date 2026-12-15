import { CommonModule } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./login.component.html",
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = "";
  password = "";
  error = signal("");
  info = signal("");
  needsVerification = signal(false);
  emailError = signal("");
  passwordError = signal("");
  loading = signal(false);

  submit() {
    this.error.set("");
    this.info.set("");
    this.needsVerification.set(false);
    this.emailError.set("");
    this.passwordError.set("");

    if (!this.email.trim()) {
      this.emailError.set("Inserisci l’email aziendale.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(this.email)) {
      this.emailError.set(
        "Inserisci un indirizzo email valido, ad esempio nome@azienda.it.",
      );
      return;
    }
    if (!this.password) {
      this.passwordError.set("Inserisci la password.");
      return;
    }

    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.router.navigateByUrl(
          result.user.role === "ACADEMY" ? "/academy" : "/dipendente",
        );
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(
          error.error?.message || "Impossibile effettuare l’accesso.",
        );
        this.needsVerification.set(error.error?.code === "EMAIL_NOT_VERIFIED");
      },
    });
  }

  resend() {
    this.error.set("");
    this.info.set("");
    this.loading.set(true);
    this.auth.resendVerification(this.email.trim()).subscribe({
      next: (result) => {
        this.loading.set(false);
        this.info.set(result.message);
      },
      error: (error) => {
        this.loading.set(false);
        this.error.set(
          error.error?.message || "Impossibile inviare l’email di conferma.",
        );
      },
    });
  }
}
