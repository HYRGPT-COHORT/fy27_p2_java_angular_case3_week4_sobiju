import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { IssueRequest, IssueResponse, IssueDetailsResponse } from '../models/issue.model';
import { IssueStatus } from '../models/issue.model';

@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly base = '/api/issues';

  constructor(private http: HttpClient) {}

  /** POST /api/issues */
  create(request: IssueRequest): Observable<IssueResponse> {
    return this.http.post<IssueResponse>(this.base, request).pipe(
      map(issue => this.normalizeIssue(issue))
    );
  }

  /** GET /api/issues */
  getAll(): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(this.base).pipe(
      map(issues => issues.map(issue => this.normalizeIssue(issue)))
    );
  }

  /** GET /api/issues/{issueId} */
  getById(issueId: number): Observable<IssueResponse> {
    return this.http.get<IssueResponse>(`${this.base}/${issueId}`).pipe(
      map(issue => this.normalizeIssue(issue))
    );
  }

  /** PUT /api/issues/{issueId} — backend requires the full IssueRequest object */
  update(issueId: number, request: IssueRequest): Observable<IssueResponse> {
    return this.http.put<IssueResponse>(`${this.base}/${issueId}`, request).pipe(
      map(issue => this.normalizeIssue(issue))
    );
  }

  /** DELETE /api/issues/{issueId} */
  delete(issueId: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${issueId}`);
  }

  /** GET /api/issues/project/{projectId} */
  getByProject(projectId: number): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(`${this.base}/project/${projectId}`).pipe(
      map(issues => issues.map(issue => this.normalizeIssue(issue)))
    );
  }

  /** GET /api/issues/assignee/{assigneeId} */
  getByAssignee(assigneeId: number): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(`${this.base}/assignee/${assigneeId}`).pipe(
      map(issues => issues.map(issue => this.normalizeIssue(issue)))
    );
  }

  /** GET /api/issues/owner/{ownerId} */
  getByOwner(ownerId: number): Observable<IssueResponse[]> {
    return this.http.get<IssueResponse[]>(`${this.base}/owner/${ownerId}`).pipe(
      map(issues => issues.map(issue => this.normalizeIssue(issue)))
    );
  }

  /** GET /api/issues/{issueId}/details */
  getDetails(issueId: number): Observable<IssueDetailsResponse> {
    return this.http.get<IssueDetailsResponse>(`${this.base}/${issueId}/details`).pipe(
      map(details => ({
        ...details,
        issue: this.normalizeIssue(details.issue)
      }))
    );
  }

  private normalizeIssue(issue: IssueResponse): IssueResponse {
    return {
      ...issue,
      status: this.normalizeStatus(issue.status as string)
    };
  }

  private normalizeStatus(status: string): IssueStatus {
    const normalized = (status ?? '').toLowerCase();
    if (normalized === IssueStatus.Open) return IssueStatus.Open;
    if (normalized === IssueStatus.InProgress) return IssueStatus.InProgress;
    if (normalized === IssueStatus.Resolved) return IssueStatus.Resolved;
    if (normalized === IssueStatus.Closed || normalized === 'completed') return IssueStatus.Closed;
    return IssueStatus.Open;
  }
}
