import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { IssueService } from '../../../core/services/issue.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { IssueDetailsResponse, IssueRequest } from '../../../core/models/issue.model';
import { IssueStatus } from '../../../core/models/issue.model';
import { STATUS_OPTIONS } from '../../../core/constants/issue-mappings.constants';

@Component({
  selector: 'app-assignee-issue-detail',
  templateUrl: './assignee-issue-detail.component.html',
  styleUrls: ['./assignee-issue-detail.component.css']
})
export class AssigneeIssueDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  issueId!: number;
  issueDetails: IssueDetailsResponse | null = null;
  loading = true;
  saving = false;
  loadError = '';
  errorMessage = '';

  /** Selected status for update — only enabled when changed */
  selectedStatus: IssueStatus | '' = '';
  originalStatus: IssueStatus | '' = '';

  readonly statusOptions = STATUS_OPTIONS;

  get statusChanged(): boolean {
    return this.selectedStatus !== '' && this.selectedStatus !== this.originalStatus;
  }

  constructor(
    private issueService: IssueService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.issueId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetails();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDetails(): void {
    this.loading = true;
    this.issueService.getDetails(this.issueId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loading = false)))
      .subscribe({
        next: (details) => {
          this.issueDetails = details;
          this.selectedStatus = details.issue.status;
          this.originalStatus = details.issue.status;
        },
        error: () => (this.loadError = 'Failed to load issue details.')
      });
  }

  onSaveStatus(): void {
    if (!this.statusChanged || this.saving || !this.issueDetails) return;
    this.saving = true;
    this.errorMessage = '';

    const issue = this.issueDetails.issue;

    // Backend requires full IssueRequest for updates
    const payload: IssueRequest = {
      projectId: issue.project,
      assignee: issue.assignee,
      description: issue.description,
      summary: issue.summary,
      priority: issue.priority,
      status: this.selectedStatus as IssueStatus,
      createdBy: issue.createdBy,
      sprint: issue.sprint,
      storyPoint: issue.storyPoint,
      tags: issue.tags,
      type: issue.type
    };

    this.issueService.update(this.issueId, payload)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.toast.success('Status updated successfully.');
          this.router.navigate(['/assignee/dashboard']);
        },
        error: (err) => {
          this.errorMessage = this.extractError(err);
        }
      });
  }

  private extractError(err: any): string {
    const body = err?.error;
    if (body?.message) return body.message;
    if (typeof body === 'string') return body;
    return 'Update failed. Please try again.';
  }
}
