import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { IssueResponse } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';
import { STATUS_LABEL_MAP, STATUS_COLOR_MAP, PRIORITY_OPTIONS } from '../../../core/constants/issue-mappings.constants';
import { getAvatarUrl } from '../../utils/avatar.util';

@Component({
  selector: 'app-issue-card',
  templateUrl: './issue-card.component.html',
  styleUrls: ['./issue-card.component.css']
})
export class IssueCardComponent {
  @Input() issue!: IssueResponse;
  /** Map of userId → UserResponse for resolving assignee name/avatar */
  @Input() usersMap: Record<number, UserResponse> = {};
  /** Route prefix for detail navigation: '/owner/issues' or '/assignee/issues' */
  @Input() routePrefix = '/owner/issues';

  constructor(private router: Router) {}

  navigateToDetail(): void {
    this.router.navigate([this.routePrefix, this.issue.id]);
  }

  getStatusLabel(status: string): string {
    return STATUS_LABEL_MAP[status as keyof typeof STATUS_LABEL_MAP] ?? status;
  }

  getStatusColor(status: string): string {
    return STATUS_COLOR_MAP[status as keyof typeof STATUS_COLOR_MAP] ?? '';
  }

  getPriorityLabel(priority: string): string {
    return PRIORITY_OPTIONS.find(p => p.value === priority)?.label ?? priority;
  }

  getAssigneeName(): string {
    const user = this.usersMap[this.issue.assignee];
    return user ? user.name : `User #${this.issue.assignee}`;
  }

  getAssigneeAvatar(): string {
    const user = this.usersMap[this.issue.assignee];
    return getAvatarUrl(user?.profile, user?.name ?? String(this.issue.assignee));
  }
}
