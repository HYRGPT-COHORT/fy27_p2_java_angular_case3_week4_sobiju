import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { ProjectService } from '../../../core/services/project.service';
import { IssueService } from '../../../core/services/issue.service';
import { SessionUser } from '../../../core/models/user.model';
import { UserResponse } from '../../../core/models/user.model';
import { ProjectResponse } from '../../../core/models/project.model';
import { IssueResponse, IssueStatus, IssuePriority } from '../../../core/models/issue.model';
import { KANBAN_COLUMNS } from '../../../core/constants/issue-mappings.constants';
import { getAvatarUrl } from '../../../shared/utils/avatar.util';

@Component({
  selector: 'app-owner-dashboard',
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.css']
})
export class OwnerDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  sessionUser: SessionUser | null = null;
  allUsers: UserResponse[] = [];
  usersMap: Record<number, UserResponse> = {};

  projects: ProjectResponse[] = [];
  selectedProject: ProjectResponse | null = null;

  allIssues: IssueResponse[] = [];
  filteredIssues: IssueResponse[] = [];

  loadingProjects = false;
  loadingIssues = false;
  projectsError = '';
  issuesError = '';

  searchQuery = '';
  searchError = '';
  filterAssignee = '';
  filterPriority = '';

  readonly kanbanColumns = KANBAN_COLUMNS;
  readonly IssueStatus = IssueStatus;

  get avatarUrl(): string {
    return getAvatarUrl(this.sessionUser?.profile, this.sessionUser?.name ?? '');
  }

  get assigneeOptions(): UserResponse[] {
    const ids = new Set(this.allIssues.map(i => i.assignee).filter(Boolean));
    return this.allUsers.filter(u => ids.has(u.userId));
  }

  get priorityOptions(): string[] {
    return [...new Set(this.allIssues.map(i => i.priority))];
  }

  constructor(
    private auth: AuthService,
    private userService: UserService,
    private projectService: ProjectService,
    private issueService: IssueService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.sessionUser = this.auth.getSessionUser();
    this.loadUsers();
    this.loadProjects();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadUsers(): void {
    this.userService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (users) => {
          this.allUsers = users;
          this.usersMap = users.reduce((m, u) => ({ ...m, [u.userId]: u }), {});
        }
      });
  }

  private loadProjects(): void {
    if (!this.sessionUser) return;
    this.loadingProjects = true;
    this.projectsError = '';

    this.projectService.getByOwner(this.sessionUser.userId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loadingProjects = false)))
      .subscribe({
        next: (projects) => {
          this.projects = projects;
          if (projects.length > 0) {
            this.selectProject(projects[0]);
          }
        },
        error: () => (this.projectsError = 'Failed to load projects.')
      });
  }

  selectProject(project: ProjectResponse): void {
    this.selectedProject = project;
    this.loadIssues(project.id);
  }

  private loadIssues(projectId: number): void {
    this.loadingIssues = true;
    this.issuesError = '';

    this.issueService.getByProject(projectId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loadingIssues = false)))
      .subscribe({
        next: (issues) => {
          this.allIssues = issues;
          this.applyFilters();
        },
        error: () => (this.issuesError = 'Failed to load issues.')
      });
  }

  onSearch(): void {
    this.searchError = '';
    this.applyFilters();
  }

  onFilterChange(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let issues = [...this.allIssues];

    if (this.searchQuery.trim()) {
      let regex: RegExp | null = null;
      try {
        regex = new RegExp(this.searchQuery, 'i');
      } catch {
        this.searchError = 'Invalid search expression. Using literal text search.';
        const literal = this.searchQuery.toLowerCase();
        issues = issues.filter(i =>
          i.summary?.toLowerCase().includes(literal) ||
          i.description?.toLowerCase().includes(literal)
        );
        this.filteredIssues = issues;
        return;
      }
      issues = issues.filter(i => regex!.test(i.summary) || regex!.test(i.description ?? ''));
    }

    if (this.filterAssignee) {
      const assigneeId = Number(this.filterAssignee);
      issues = issues.filter(i => i.assignee === assigneeId);
    }

    if (this.filterPriority) {
      issues = issues.filter(i => i.priority === this.filterPriority);
    }

    this.filteredIssues = issues;
  }

  getIssuesByStatus(status: IssueStatus): IssueResponse[] {
    return this.filteredIssues.filter(i => i.status === status);
  }

  getOwnerName(): string {
    return this.selectedProject
      ? this.usersMap[this.selectedProject.projectOwnerId]?.name ?? `User #${this.selectedProject.projectOwnerId}`
      : '';
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  get ownedIssueCount(): number {
    return this.allIssues.filter(i => i.createdBy === this.sessionUser?.userId).length;
  }

  compareById(a: ProjectResponse | null, b: ProjectResponse | null): boolean {
    return a?.id === b?.id;
  }
}
