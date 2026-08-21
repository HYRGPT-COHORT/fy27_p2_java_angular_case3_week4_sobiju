import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/guards/auth.guard';
import { RoleGuard } from '../../core/guards/role.guard';
import { UserRole } from '../../core/models/user.model';

import { OwnerDashboardComponent } from './dashboard/owner-dashboard.component';
import { CreateProjectComponent } from './create-project/create-project.component';
import { CreateIssueComponent } from './create-issue/create-issue.component';
import { IssueDetailComponent } from './issue-detail/issue-detail.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard, RoleGuard],
    data: { role: UserRole.ProjectOwner },
    children: [
      { path: 'dashboard', component: OwnerDashboardComponent },
      { path: 'create-project', component: CreateProjectComponent },
      { path: 'create-issue', component: CreateIssueComponent },
      { path: 'issues/:id', component: IssueDetailComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  declarations: [
    OwnerDashboardComponent,
    CreateProjectComponent,
    CreateIssueComponent,
    IssueDetailComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class ProjectOwnerModule {}
