/** Backend string enum for issue status */
export enum IssueStatus {
  Open = 'open',
  InProgress = 'in_progress',
  Resolved = 'resolved',
  Closed = 'closed'
}

/** Backend string enum for issue priority */
export enum IssuePriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Critical = 'critical'
}

/** Backend string enum for issue type */
export enum IssueType {
  Bug = 'bug',
  Task = 'task',
  Story = 'story'
}

/** Issue DTO returned by backend */
export interface IssueResponse {
  id: number;
  project: number;        // projectId
  assignee: number;
  createdOn: string;      // yyyy-MM-dd
  lastUpdated: string;    // yyyy-MM-dd
  summary: string;
  description: string;
  priority: IssuePriority;
  status: IssueStatus;
  createdBy: number;
  sprint?: string;
  storyPoint?: number;
  tags?: string;
  type: IssueType;
}

/** Request body for POST/PUT /api/issues — must match backend IssueRequest exactly */
export interface IssueRequest {
  projectId: number;
  assignee?: number;
  description?: string;
  summary: string;
  priority: IssuePriority;
  status: IssueStatus;
  createdBy: number;
  sprint?: string;
  storyPoint?: number;
  tags?: string;
  type: IssueType;
}

/** User details embedded in IssueDetailsResponse */
export interface UserDetailsResponse {
  userId: number;
  name: string;
  email: string;
  profile: string;
  role: string;
}

/** Project details embedded in IssueDetailsResponse */
export interface ProjectDetailInIssue {
  id: number;
  projectName: string;
  projectOwnerId: number;
  startDate: string;
  endDate: string;
}

/** Response from GET /api/issues/{id}/details */
export interface IssueDetailsResponse {
  issue: IssueResponse;
  project?: ProjectDetailInIssue;
  createdByUser?: UserDetailsResponse;
  assigneeUser?: UserDetailsResponse;
}
