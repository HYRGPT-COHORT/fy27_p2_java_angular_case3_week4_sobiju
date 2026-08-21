import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectRequest, ProjectResponse, ProjectDetailsResponse } from '../models/project.model';
import { IssueResponse } from '../models/issue.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly base = '/api/projects';

  constructor(private http: HttpClient) {}

  /** POST /api/projects */
  create(request: ProjectRequest): Observable<ProjectResponse> {
    return this.http.post<ProjectResponse>(this.base, request);
  }

  /** GET /api/projects */
  getAll(): Observable<ProjectResponse[]> {
    return this.http.get<ProjectResponse[]>(this.base);
  }

  /** GET /api/projects/{projectId} */
  getById(projectId: number): Observable<ProjectResponse> {
    return this.http.get<ProjectResponse>(`${this.base}/${projectId}`);
  }

  /** PUT /api/projects/{projectId} */
  update(projectId: number, request: ProjectRequest): Observable<ProjectResponse> {
    return this.http.put<ProjectResponse>(`${this.base}/${projectId}`, request);
  }

  /** DELETE /api/projects/{projectId} */
  delete(projectId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${projectId}`);
  }

  /** GET /api/projects/owner/{ownerId} */
  getByOwner(ownerId: number): Observable<ProjectResponse[]> {
    return this.http.get<ProjectResponse[]>(`${this.base}/owner/${ownerId}`);
  }

  /** GET /api/projects/{projectId}/issues */
  getIssues(projectId: number): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(`${this.base}/${projectId}/issues`);
  }

  /** GET /api/projects/{projectId}/details */
  getDetails(projectId: number): Observable<ProjectDetailsResponse> {
    return this.http.get<ProjectDetailsResponse>(`${this.base}/${projectId}/details`);
  }
}
