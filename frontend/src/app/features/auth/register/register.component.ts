import { CommonModule } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./register.component.html",
})
export class RegisterComponent {
  private auth = inject(AuthService);

  name = "";
  email = "";
  department = "";
  password = "";
  confirm = "";
  errors = signal<Record<string, string>>({});
  error = signal("");
  info = signal("");
  loading = signal(false);
  sent = signal(false);
  canResend = signal(false);

  submit() {
    this.error.set("");
    this.info.set("");
    this.canResend.set(false);
    const errors: Record<string, string> = {};

    if (!this.name.trim()) errors["name"] = "Inserisci nome e cognome.";
    if (!this.email.trim()) errors["email"] = "Inserisci l’email aziendale.";
    else if (!/^\S+@\S+\.\S+$/.test(this.email.trim()))
      errors["email"] =
        "Inserisci un indirizzo email valido, ad esempio nome@azienda.it.";
    if (this.password.length < 8)
      errors["password"] = "La password deve contenere almeno 8 caratteri.";
    if (this.confirm !== this.password)
      errors["confirm"] = "Le password non coincidono.";

    this.errors.set(errors);
    if (Object.keys(errors).length) return;

    this.loading.set(true);
    this.auth
      .register({
        name: this.name.trim(),
        email: this.email.trim(),
        password: this.password,
        department: this.department.trim() || undefined,
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.password = "";
          this.confirm = "";
          this.sent.set(true);
        },
        error: (error) => {
          this.loading.set(false);
          this.error.set(
            error.error?.message || "Impossibile completare la registrazione.",
          );
          this.canResend.set(error.error?.code === "EMAIL_NOT_VERIFIED");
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
