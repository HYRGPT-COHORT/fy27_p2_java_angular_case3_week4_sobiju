import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { IssueService } from '../../../core/services/issue.service';
import { ProjectService } from '../../../core/services/project.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserResponse, UserRole } from '../../../core/models/user.model';
import { ProjectResponse } from '../../../core/models/project.model';
import { IssueResponse, IssueDetailsResponse, IssueRequest, IssueStatus } from '../../../core/models/issue.model';
import {
  STATUS_OPTIONS, PRIORITY_OPTIONS, TYPE_OPTIONS, PRIME_NUMBERS
} from '../../../core/constants/issue-mappings.constants';

function storyPointValidator(control: AbstractControl) {
  const val = control.value;
  if (!val && val !== 0) return null;
  const num = Number(val);
  if (!Number.isInteger(num) || num < 0) return { invalidStoryPoint: true };
  if (!PRIME_NUMBERS.includes(num)) return { notPrime: true };
  return null;
}

function sprintValidator(control: AbstractControl) {
  const val = control.value;
  if (!val) return null;
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) return { invalidSprint: true };
  return null;
}

@Component({
  selector: 'app-issue-detail',
  templateUrl: './issue-detail.component.html',
  styleUrls: ['./issue-detail.component.css']
})
export class IssueDetailComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  issueId!: number;
  issueDetails: IssueDetailsResponse | null = null;
  loading = true;
  saving = false;
  deleting = false;
  editMode = false;
  errorMessage = '';
  loadError = '';

  form!: FormGroup;
  projects: ProjectResponse[] = [];
  assignees: UserResponse[] = [];

  readonly statusOptions = STATUS_OPTIONS;
  readonly priorityOptions = PRIORITY_OPTIONS;
  readonly typeOptions = TYPE_OPTIONS;
  readonly primeNumbers = PRIME_NUMBERS;

  constructor(
    private fb: FormBuilder,
    private issueService: IssueService,
    private projectService: ProjectService,
    private userService: UserService,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.issueId = Number(this.route.snapshot.paramMap.get('id'));
    this.buildForm();
    this.loadDetails();
    this.loadDropdownData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      summary: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      projectId: ['', Validators.required],
      type: ['', Validators.required],
      priority: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(255)]],
      assignee: ['', Validators.required],
      sprint: ['', sprintValidator],
      status: ['', Validators.required],
      storyPoint: ['', storyPointValidator],
      tags: ['', Validators.maxLength(100)]
    });
  }

  private loadDetails(): void {
    this.loading = true;
    this.issueService.getDetails(this.issueId)
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loading = false)))
      .subscribe({
        next: (details) => {
          this.issueDetails = details;
          this.patchForm(details.issue);
        },
        error: () => (this.loadError = 'Failed to load issue details.')
      });
  }

  private loadDropdownData(): void {
    const userId = this.auth.getCurrentUserId()!;
    this.projectService.getByOwner(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({ next: p => (this.projects = p) });

    this.userService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: users => (this.assignees = users.filter(u => u.role === UserRole.Assignee))
      });
  }

  private patchForm(issue: IssueResponse): void {
    this.form.patchValue({
      summary: issue.summary,
      projectId: issue.project,
      type: issue.type,
      priority: issue.priority,
      description: issue.description,
      assignee: issue.assignee,
      sprint: issue.sprint,
      status: issue.status,
      storyPoint: issue.storyPoint,
      tags: issue.tags
    });
  }

  get f() { return this.form.controls; }

  toggleEdit(): void {
    this.editMode = !this.editMode;
    if (!this.editMode && this.issueDetails) {
      this.patchForm(this.issueDetails.issue);
    }
    this.errorMessage = '';
  }

  onReset(): void {
    if (this.issueDetails) {
      this.patchForm(this.issueDetails.issue);
      this.form.markAsPristine();
    }
    this.errorMessage = '';
  }

  onSave(): void {
    if (this.form.invalid || this.saving) return;
    this.saving = true;
    this.errorMessage = '';

    const v = this.form.value;
    const original = this.issueDetails!.issue;

    // Backend requires full IssueRequest object for updates
    const payload: IssueRequest = {
      projectId: Number(v.projectId),
      assignee: v.assignee ? Number(v.assignee) : undefined,
      description: v.description?.trim() || undefined,
      summary: v.summary.trim(),
      priority: v.priority,
      status: v.status,
      createdBy: original.createdBy,
      sprint: v.sprint ? String(v.sprint).trim() : undefined,
      storyPoint: v.storyPoint ? Number(v.storyPoint) : undefined,
      tags: v.tags?.trim() || undefined,
      type: v.type
    };

    this.issueService.update(this.issueId, payload)
      .pipe(finalize(() => (this.saving = false)))
      .subscribe({
        next: () => {
          this.toast.success('Issue updated successfully.');
          this.editMode = false;
          this.loadDetails();
        },
        error: (err) => {
          this.errorMessage = this.extractError(err);
        }
      });
  }

  onDelete(): void {
    if (!confirm(`Delete issue "${this.issueDetails?.issue.summary}"? This cannot be undone.`)) return;
    this.deleting = true;
    this.issueService.delete(this.issueId)
      .pipe(finalize(() => (this.deleting = false)))
      .subscribe({
        next: () => {
          this.toast.success('Issue deleted.');
          this.router.navigate(['/owner/dashboard']);
        },
        error: (err) => {
          this.toast.error(this.extractError(err));
        }
      });
  }

  private extractError(err: any): string {
    const body = err?.error;
    if (body?.fieldErrors) return Object.values(body.fieldErrors).join(' ');
    if (body?.message) return body.message;
    if (typeof body === 'string') return body;
    return 'Operation failed. Please try again.';
  }

  getStatusLabel(status?: IssueStatus): string {
    if (!status) return '';
    return this.statusOptions.find(s => s.value === status)?.label ?? status;
  }
}
