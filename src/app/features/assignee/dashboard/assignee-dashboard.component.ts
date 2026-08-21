import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { IssueService } from '../../../core/services/issue.service';
import { SessionUser, UserResponse } from '../../../core/models/user.model';
import { IssueResponse, IssueStatus } from '../../../core/models/issue.model';
import { KANBAN_COLUMNS } from '../../../core/constants/issue-mappings.constants';
import { getAvatarUrl } from '../../../shared/utils/avatar.util';

@Component({
  selector: 'app-assignee-dashboard',
  templateUrl: './assignee-dashboard.component.html',
  styleUrls: ['./assignee-dashboard.component.css']
})
export class AssigneeDashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  sessionUser: SessionUser | null = null;
  usersMap: Record<number, UserResponse> = {};

  allIssues: IssueResponse[] = [];
  filteredIssues: IssueResponse[] = [];

  loading = false;
  error = '';

  searchQuery = '';
  searchError = '';

  readonly kanbanColumns = KANBAN_COLUMNS;
  readonly IssueStatus = IssueStatus;

  get avatarUrl(): string {
    return getAvatarUrl(this.sessionUser?.profile, this.sessionUser?.name ?? '');
  }

  constructor(
    private auth: AuthService,
    private userService: UserService,
    private issueService: IssueService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.sessionUser = this.auth.getSessionUser();
    this.loadUsers();
    this.loadIssues();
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
          this.usersMap = users.reduce((m, u) => ({ ...m, [u.userId]: u }), {});
        }
      });
  }

  private loadIssues(): void {
    if (!this.sessionUser) return;
    this.loading = true;
    this.error = '';

    this.issueService.getByAssignee(this.sessionUser.userId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loading = false)))
      .subscribe({
        next: (issues) => {
          this.allIssues = issues;
          this.applyFilters();
        },
        error: () => (this.error = 'Failed to load your issues.')
      });
  }

  onSearch(): void {
    this.searchError = '';
    this.applyFilters();
  }

  applyFilters(): void {
    let issues = [...this.allIssues];

    if (this.searchQuery.trim()) {
      let regex: RegExp | null = null;
      try {
        regex = new RegExp(this.searchQuery, 'i');
      } catch {
        this.searchError = 'Invalid search expression. Using literal match.';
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

    this.filteredIssues = issues;
  }

  getIssuesByStatus(status: IssueStatus): IssueResponse[] {
    return this.filteredIssues.filter(i => i.status === status);
  }

  navigateToIssue(issueId: number): void {
    this.router.navigate(['/assignee/issues', issueId]);
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
