import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuthGuard } from '../../core/guards/auth.guard';
import { RoleGuard } from '../../core/guards/role.guard';
import { UserRole } from '../../core/models/user.model';

import { AssigneeDashboardComponent } from './dashboard/assignee-dashboard.component';
import { AssigneeIssueDetailComponent } from './issue-detail/assignee-issue-detail.component';

const routes: Routes = [
  {
    path: '',
    canActivate: [AuthGuard, RoleGuard],
    data: { role: UserRole.Assignee },
    children: [
      { path: 'dashboard', component: AssigneeDashboardComponent },
      { path: 'issues/:id', component: AssigneeIssueDetailComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];

@NgModule({
  declarations: [
    AssigneeDashboardComponent,
    AssigneeIssueDetailComponent
  ],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class AssigneeModule {}
