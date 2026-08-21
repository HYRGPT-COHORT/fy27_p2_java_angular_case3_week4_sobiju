import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { ProjectService } from '../../../core/services/project.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-create-project',
  templateUrl: './create-project.component.html',
  styleUrls: ['./create-project.component.css']
})
export class CreateProjectComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  currentOwnerName = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const sessionUser = this.auth.getSessionUser();
    const currentUserId = sessionUser?.userId;
    this.currentOwnerName = sessionUser?.name ?? '';

    this.form = this.fb.group({
      projectName: ['', [
        Validators.required,
        Validators.maxLength(150),
        Validators.pattern(/^[\w\s\-.,!?()&]+$/)
      ]],
      projectOwnerId: [currentUserId ?? '', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    }, { validators: this.endDateAfterStart });
  }

  private endDateAfterStart(group: FormGroup) {
    const start = group.get('startDate')?.value;
    const end = group.get('endDate')?.value;
    if (start && end && end < start) {
      return { endBeforeStart: true };
    }
    return null;
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.errorMessage = '';

    const v = this.form.value;
    this.projectService.create({
      projectName: v.projectName.trim(),
      projectOwnerId: Number(v.projectOwnerId),
      startDate: v.startDate,
      endDate: v.endDate
    }).pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (project) => {
          this.toast.success(`Project "${project.projectName}" created successfully.`);
          this.router.navigate(['/owner/dashboard']);
        },
        error: (err) => {
          this.errorMessage = this.extractError(err);
        }
      });
  }

  onReset(): void {
    this.form.reset({ projectOwnerId: this.auth.getCurrentUserId() ?? '' });
    this.currentOwnerName = this.auth.getSessionUser()?.name ?? '';
    this.errorMessage = '';
  }

  private extractError(err: any): string {
    const body = err?.error;
    if (body?.fieldErrors) return Object.values(body.fieldErrors).join(' ');
    if (body?.message) return body.message;
    if (typeof body === 'string') return body;
    return 'Failed to create project. Please try again.';
  }
}
