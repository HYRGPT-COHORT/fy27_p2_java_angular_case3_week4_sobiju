import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserRole } from '../../../core/models/user.model';

/** Custom validator for URL format */
function urlValidator(control: import('@angular/forms').AbstractControl) {
  const value = control.value;
  if (!value) return null; // optional
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { invalidUrl: true };
    }
    return null;
  } catch {
    return { invalidUrl: true };
  }
}

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  errorMessage = '';

  readonly roles = [
    { label: 'Project Owner', value: UserRole.ProjectOwner },
    { label: 'Assignee', value: UserRole.Assignee }
  ];

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.pattern(/\S/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      profile: ['', [urlValidator]],
      role: ['', Validators.required]
    });
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.errorMessage = '';

    const v = this.form.value;
    this.auth.signup({
      name: v.name.trim(),
      email: v.email.trim(),
      password: v.password,
      profile: v.profile?.trim() || undefined,
      role: v.role
    }).subscribe({
      next: () => {
        this.loading = false;
        this.toast.success('Account created! Please sign in.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = this.extractError(err);
      }
    });
  }

  onReset(): void {
    this.form.reset();
    this.errorMessage = '';
  }

  private extractError(err: any): string {
    const body = err?.error;
    if (body?.fieldErrors) {
      return Object.values(body.fieldErrors).join(' ');
    }
    if (body?.message) return body.message;
    if (typeof body === 'string') return body;
    return 'Registration failed. Please try again.';
  }
}
