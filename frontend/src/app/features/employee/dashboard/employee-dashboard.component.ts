import { CommonModule, DatePipe } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { Assignment } from "../../../core/models/academy.models";
import { AcademyService } from "../../../core/services/academy.service";
import { AuthService } from "../../../core/services/auth.service";
import { HeaderComponent } from "../../../shared/components/header/header.component";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, HeaderComponent],
  templateUrl: "./employee-dashboard.component.html",
})
export class EmployeeDashboardComponent {
  auth = inject(AuthService);
  api = inject(AcademyService);
  router = inject(Router);
  user = this.auth.user;

  assignments = signal<Assignment[]>([]);
  statusFilter = "";
  categoryFilter = "";
  deadlineFilter = "";
  notice = signal("");

  constructor() {
    if (!this.user() || this.user()!.role !== "EMPLOYEE") {
      this.router.navigateByUrl("/login");
    } else {
      this.load();
    }
  }

  load() {
    this.api.assignments().subscribe((value) => this.assignments.set(value));
  }

  categories() {
    return [
      ...new Set(
        this.assignments().map((assignment) => assignment.course.category),
      ),
    ];
  }

  filtered() {
    return this.assignments().filter(
      (assignment) =>
        (!this.statusFilter || assignment.status === this.statusFilter) &&
        (!this.categoryFilter ||
          assignment.course.category === this.categoryFilter) &&
        (!this.deadlineFilter || assignment.dueDate <= this.deadlineFilter),
    );
  }

  assigned() {
    return this.assignments().filter(
      (assignment) => assignment.status === "ASSEGNATO",
    ).length;
  }
  overdue() {
    return this.assignments().filter(
      (assignment) => assignment.status === "SCADUTO",
    ).length;
  }
  completed() {
    return this.assignments().filter(
      (assignment) => assignment.status === "COMPLETATO",
    ).length;
  }

  label(status: string) {
    return (
      (
        {
          ASSEGNATO: "Assegnato",
          COMPLETATO: "Completato",
          SCADUTO: "Scaduto",
          ANNULLATO: "Annullato",
        } as Record<string, string>
      )[status] || status
    );
  }

  complete(assignment: Assignment) {
    this.api.completeAssignment(assignment.id).subscribe(() => this.load());
  }

  detail(assignment: Assignment) {
    this.notice.set(
      `${assignment.course.title} — ${assignment.course.description} | Categoria: ${assignment.course.category} | Durata: ${assignment.course.durationHours} ore | Assegnato il: ${assignment.assignedAt} | Scadenza: ${assignment.dueDate} | Stato: ${this.label(assignment.status)}`,
    );
  }
}
