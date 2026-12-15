import { CommonModule } from "@angular/common";
import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import {
  Assignment,
  Course,
  Report,
  User,
} from "../../../core/models/academy.models";
import { AcademyService } from "../../../core/services/academy.service";
import { AuthService } from "../../../core/services/auth.service";
import { HeaderComponent } from "../../../shared/components/header/header.component";

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, HeaderComponent],
  templateUrl: "./academy-dashboard.component.html",
})
export class AcademyDashboardComponent {
  auth = inject(AuthService);
  api = inject(AcademyService);
  router = inject(Router);
  tab = signal("assignments");

  courses = signal<Course[]>([]);
  employees = signal<User[]>([]);
  assignments = signal<Assignment[]>([]);
  report = signal<Report | null>(null);
  showAssignment = signal(false);
  showCourse = signal(false);

  editingAssignment?: Assignment;
  editingCourse?: Course;
  assignmentStatus = "";
  assignmentCategory = "";
  assignmentCourse = "";
  assignmentEmployee = "";
  reportMonth = "";
  reportCategory = "";
  reportEmployee = "";
  assignmentForm: any = {};
  courseForm: any = {};
  notice = signal("");

  constructor() {
    if (!this.auth.user() || this.auth.user()!.role !== "ACADEMY") {
      this.router.navigateByUrl("/login");
    } else {
      this.load();
    }
  }

  load() {
    this.api.courses().subscribe((value) => this.courses.set(value));
    this.api.employees().subscribe((value) => this.employees.set(value));
    this.api.assignments().subscribe((value) => this.assignments.set(value));
    this.loadReport();
  }

  loadReport() {
    const params = new URLSearchParams();
    if (this.reportMonth) params.set("month", this.reportMonth);
    if (this.reportCategory) params.set("category", this.reportCategory);
    if (this.reportEmployee) params.set("employeeId", this.reportEmployee);
    this.api
      .report(params.toString() ? `?${params}` : "")
      .subscribe((value) => this.report.set(value));
  }

  categories() {
    return [...new Set(this.courses().map((course) => course.category))];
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

  filteredAssignments() {
    return this.assignments().filter(
      (item) =>
        (!this.assignmentStatus || item.status === this.assignmentStatus) &&
        (!this.assignmentCategory ||
          item.course.category === this.assignmentCategory) &&
        (!this.assignmentCourse || item.courseId === this.assignmentCourse) &&
        (!this.assignmentEmployee ||
          item.employeeId === this.assignmentEmployee),
    );
  }

  assignableCourses() {
    return this.courses().filter(
      (course) =>
        course.active || course.id === this.editingAssignment?.courseId,
    );
  }

  newAssignment() {
    this.editingAssignment = undefined;
    this.assignmentForm = {};
    this.showAssignment.set(true);
  }

  editAssignment(item: Assignment) {
    this.editingAssignment = item;
    this.assignmentForm = {
      employeeId: item.employeeId,
      courseId: item.courseId,
      dueDate: item.dueDate,
    };
    this.showAssignment.set(true);
  }

  saveAssignment() {
    if (!this.assignmentForm.employeeId)
      return this.notice.set(
        "Seleziona il dipendente a cui assegnare il corso.",
      );
    if (!this.assignmentForm.courseId)
      return this.notice.set("Seleziona il corso da assegnare.");
    if (!this.assignmentForm.dueDate)
      return this.notice.set("Inserisci la data di scadenza.");
    const request = this.editingAssignment
      ? this.api.updateAssignment(
          this.editingAssignment.id,
          this.assignmentForm,
        )
      : this.api.createAssignment(this.assignmentForm);
    request.subscribe({
      next: () => {
        this.showAssignment.set(false);
        this.load();
      },
      error: (error) =>
        this.notice.set(
          error.error?.message || "Impossibile salvare l’assegnazione.",
        ),
    });
  }

  cancel(item: Assignment) {
    this.api.cancelAssignment(item.id).subscribe({
      next: () => {
        this.notice.set("Assegnazione annullata.");
        this.load();
      },
      error: (error) =>
        this.notice.set(
          error.error?.message || "Impossibile annullare l’assegnazione.",
        ),
    });
  }

  newCourse() {
    this.editingCourse = undefined;
    this.courseForm = { active: true, mandatory: false };
    this.showCourse.set(true);
  }

  editCourse(course: Course) {
    this.editingCourse = course;
    this.courseForm = { ...course };
    this.showCourse.set(true);
  }

  saveCourse() {
    if (!this.courseForm.title?.trim())
      return this.notice.set("Inserisci il titolo del corso.");
    if (!this.courseForm.category?.trim())
      return this.notice.set("Inserisci la categoria del corso.");
    if (
      !this.courseForm.durationHours ||
      Number(this.courseForm.durationHours) <= 0
    ) {
      return this.notice.set(
        "La durata prevista deve essere maggiore di zero.",
      );
    }
    if (!this.courseForm.description?.trim())
      return this.notice.set("Inserisci una descrizione del corso.");
    const request = this.editingCourse
      ? this.api.updateCourse(this.editingCourse.id, this.courseForm)
      : this.api.createCourse(this.courseForm);
    request.subscribe({
      next: () => {
        this.showCourse.set(false);
        this.load();
      },
      error: (error) =>
        this.notice.set(
          error.error?.message || "Impossibile salvare il corso.",
        ),
    });
  }

  toggleCourse(course: Course) {
    this.api
      .updateCourse(course.id, { active: !course.active })
      .subscribe(() => this.load());
  }

  removeCourse(course: Course) {
    this.api.deleteCourse(course.id).subscribe({
      next: () => {
        this.notice.set("Corso eliminato.");
        this.load();
      },
      error: (error) =>
        this.notice.set(error.error?.message || "Eliminazione non consentita."),
    });
  }
}
