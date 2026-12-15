import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Assignment, Course, Report, User } from "../models/academy.models";

const API = "http://localhost:3000/api";

@Injectable({ providedIn: "root" })
export class AcademyService {
  constructor(private http: HttpClient) {}

  courses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${API}/courses`);
  }
  createCourse(course: Partial<Course>) {
    return this.http.post<Course>(`${API}/courses`, course);
  }
  updateCourse(id: string, course: Partial<Course>) {
    return this.http.put<Course>(`${API}/courses/${id}`, course);
  }
  deleteCourse(id: string) {
    return this.http.delete(`${API}/courses/${id}`);
  }

  employees(): Observable<User[]> {
    return this.http.get<User[]>(`${API}/employees`);
  }

  assignments(params = ""): Observable<Assignment[]> {
    return this.http.get<Assignment[]>(`${API}/assignments${params}`);
  }
  createAssignment(data: object) {
    return this.http.post<Assignment>(`${API}/assignments`, data);
  }
  updateAssignment(id: string, data: object) {
    return this.http.put<Assignment>(`${API}/assignments/${id}`, data);
  }
  cancelAssignment(id: string) {
    return this.http.delete(`${API}/assignments/${id}`);
  }
  completeAssignment(id: string) {
    return this.http.post<Assignment>(`${API}/assignments/${id}/complete`, {});
  }

  report(params = ""): Observable<Report> {
    return this.http.get<Report>(`${API}/reports/summary${params}`);
  }
}
