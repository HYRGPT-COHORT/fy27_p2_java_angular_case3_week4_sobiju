import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserResponse } from '../models/user.model';
import { IssueResponse } from '../models/issue.model';
import { ProjectResponse } from '../models/project.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly base = '/api/users';

  constructor(private http: HttpClient) {}

  /** GET /api/users — retrieve all users */
  getAll(): Observable<UserResponse[]> {
    return this.http.get<UserResponse[]>(this.base);
  }

  /** GET /api/users/{userId} */
  getById(userId: number): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.base}/${userId}`);
  }

  /** GET /api/users/{userId}/issues — issues assigned to user */
  getAssignedIssues(userId: number): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(`${this.base}/${userId}/issues`);
  }

  /** GET /api/users/{userId}/projects — projects owned by user */
  getOwnedProjects(userId: number): Observable<ProjectResponse[]> {
    return this.http.get<ProjectResponse[]>(`${this.base}/${userId}/projects`);
  }
}
