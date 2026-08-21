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
import { IssueStatus, IssuePriority, IssueType } from '../../../core/models/issue.model';
import {
  STATUS_OPTIONS, PRIORITY_OPTIONS, TYPE_OPTIONS, PRIME_NUMBERS
} from '../../../core/constants/issue-mappings.constants';

function storyPointValidator(control: AbstractControl) {
  const val = control.value;
  if (!val && val !== 0) return null; // optional
  const num = Number(val);
  if (!Number.isInteger(num) || num < 0) return { invalidStoryPoint: true };
  if (!PRIME_NUMBERS.includes(num)) return { notPrime: true };
  return null;
}

function sprintValidator(control: AbstractControl) {
  const val = control.value;
  if (!val) return null; // optional
  const num = Number(val);
  if (!Number.isInteger(num) || num <= 0) return { invalidSprint: true };
  return null;
}

@Component({
  selector: 'app-create-issue',
  templateUrl: './create-issue.component.html',
  styleUrls: ['./create-issue.component.css']
})
export class CreateIssueComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  form!: FormGroup;
  loading = false;
  loadingData = false;
  projects: ProjectResponse[] = [];
  assignees: UserResponse[] = [];
  errorMessage = '';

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
    private router: Router,
    private route: ActivatedRoute,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      summary: ['', [Validators.required, Validators.maxLength(150), Validators.pattern(/^[\w\s\-.,!?()&#@]+$/)]],
      type: ['', Validators.required],
      projectId: ['', Validators.required],
      description: ['', Validators.maxLength(255)],
      priority: ['', Validators.required],
      assignee: ['', Validators.required],
      tags: ['', Validators.maxLength(100)],
      storyPoint: ['', storyPointValidator],
      sprint: ['', sprintValidator],
      status: [IssueStatus.Open, Validators.required]
    });

    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadData(): void {
    this.loadingData = true;
    const userId = this.auth.getCurrentUserId()!;

    // Load projects and users in parallel
    this.projectService.getByOwner(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({ next: p => { this.projects = p; this.applyQueryParam(); } });

    this.userService.getAll()
      .pipe(takeUntil(this.destroy$), finalize(() => (this.loadingData = false)))
      .subscribe({
        next: users => {
          this.assignees = users.filter(u => this.isRealAssignee(u));
        }
      });
  }

  private isRealAssignee(user: UserResponse): boolean {
    if (user.role !== UserRole.Assignee) return false;
    if (!user.userId || user.userId <= 0) return false;
    if (!user.name?.trim() || !user.email?.trim()) return false;

    // Avoid showing placeholder test users in production dropdowns.
    const normalizedName = user.name.trim().toLowerCase();
    const normalizedEmail = user.email.trim().toLowerCase();
    if (normalizedName === 'test assigne' || normalizedName === 'test assignee') return false;
    if (normalizedEmail.startsWith('test@') || normalizedEmail.includes('testassignee')) return false;

    return true;
  }

  private applyQueryParam(): void {
    const projectId = this.route.snapshot.queryParamMap.get('projectId');
    if (projectId) {
      this.form.patchValue({ projectId: Number(projectId) });
    }
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.errorMessage = '';

    const v = this.form.value;
    const createdBy = this.auth.getCurrentUserId()!;

    this.issueService.create({
      projectId: Number(v.projectId),
      assignee: v.assignee ? Number(v.assignee) : undefined,
      description: v.description?.trim() || undefined,
      summary: v.summary.trim(),
      priority: v.priority,
      status: v.status || IssueStatus.Open,
      createdBy,
      sprint: v.sprint ? String(v.sprint).trim() : undefined,
      storyPoint: v.storyPoint ? Number(v.storyPoint) : undefined,
      tags: v.tags?.trim() || undefined,
      type: v.type
    }).pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (issue) => {
          this.toast.success('Issue created successfully.');
          this.router.navigate(['/owner/dashboard'], {
            queryParams: { projectId: issue.project }
          });
        },
        error: (err) => {
          this.errorMessage = this.extractError(err);
        }
      });
  }

  onReset(): void {
    this.form.reset({ status: IssueStatus.Open });
    this.errorMessage = '';
  }

  private extractError(err: any): string {
    const body = err?.error;
    if (body?.fieldErrors) return Object.values(body.fieldErrors).join(' ');
    if (body?.message) return body.message;
    if (typeof body === 'string') return body;
    return 'Failed to create issue. Please try again.';
  }
}
