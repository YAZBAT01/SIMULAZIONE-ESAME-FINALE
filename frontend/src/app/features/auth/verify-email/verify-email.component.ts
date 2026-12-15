import { CommonModule } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./verify-email.component.html",
})
export class VerifyEmailComponent {
  state = signal<"loading" | "ok" | "error">("loading");
  message = signal("");

  constructor() {
    const token = inject(ActivatedRoute).snapshot.queryParamMap.get("token");
    if (!token) {
      this.state.set("error");
      this.message.set("Il link di conferma è incompleto.");
      return;
    }
    inject(AuthService)
      .verifyEmail(token)
      .subscribe({
        next: (result) => {
          this.message.set(result.message);
          this.state.set("ok");
        },
        error: (error) => {
          this.message.set(
            error.error?.message || "Impossibile confermare l’email.",
          );
          this.state.set("error");
        },
      });
  }
}
