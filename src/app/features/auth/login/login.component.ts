import { Component, OnInit } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoginRequest } from '../../../core/models/user.model';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  model: LoginRequest = { email: '', password: '' };
  selectedRole: UserRole | '' = '';
  loading = false;
  errorMessage = '';
  readonly roles = [
    { label: 'Project Owner', value: UserRole.ProjectOwner },
    { label: 'Assignee', value: UserRole.Assignee }
  ];

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    // Redirect if already logged in
    if (this.auth.isLoggedIn()) {
      this.redirectByRole();
    }
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || this.loading) return;
    this.loading = true;
    this.errorMessage = '';

    this.auth.login(this.model).subscribe({
      next: (user) => {
        if (user.role !== this.selectedRole) {
          this.loading = false;
          this.auth.logout();
          this.errorMessage = 'Selected role does not match this account.';
          return;
        }
        this.loading = false;
        this.toast.success('Login successful!');
        this.redirectByRole();
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = this.extractError(err);
      }
    });
  }

  private redirectByRole(): void {
    const role = this.auth.getCurrentUserRole();
    if (role === UserRole.ProjectOwner) {
      this.router.navigate(['/owner/dashboard']);
    } else {
      this.router.navigate(['/assignee/dashboard']);
    }
  }

  private extractError(err: any): string {
    const body = err?.error;
    if (body?.message) return body.message;
    if (typeof body === 'string') return body;
    return 'Invalid credentials. Please try again.';
  }
}
