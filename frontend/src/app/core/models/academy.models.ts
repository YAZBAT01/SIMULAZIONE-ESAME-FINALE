export type Role = "ACADEMY" | "EMPLOYEE";
export type AssignmentStatus =
  "ASSEGNATO" | "COMPLETATO" | "SCADUTO" | "ANNULLATO";
export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string;
}
export interface Course {
  id: string;
  title: string;
  description: string;
  category: string;
  durationHours: number;
  mandatory: boolean;
  active: boolean;
}
export interface Assignment {
  id: string;
  courseId: string;
  employeeId: string;
  assignedAt: string;
  dueDate: string;
  status: AssignmentStatus;
  completedAt?: string;
  course: Course;
  employee: User;
}
export interface Report {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  byCategory: {
    category: string;
    total: number;
    completed: number;
    percentage: number;
  }[];
  byMonth: { month: string; completed: number }[];
}
