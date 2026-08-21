import { Component, Input } from '@angular/core';
import { IssueResponse } from '../../../core/models/issue.model';
import { UserResponse } from '../../../core/models/user.model';
import { IssueStatus } from '../../../core/models/issue.model';
import { STATUS_LABEL_MAP, STATUS_COLOR_MAP } from '../../../core/constants/issue-mappings.constants';

@Component({
  selector: 'app-kanban-column',
  templateUrl: './kanban-column.component.html',
  styleUrls: ['./kanban-column.component.css']
})
export class KanbanColumnComponent {
  @Input() status!: IssueStatus;
  @Input() issues: IssueResponse[] = [];
  @Input() usersMap: Record<number, UserResponse> = {};
  @Input() routePrefix = '/owner/issues';

  getLabel(): string {
    return STATUS_LABEL_MAP[this.status] ?? this.status;
  }

  getColorClass(): string {
    return STATUS_COLOR_MAP[this.status] ?? '';
  }
}
