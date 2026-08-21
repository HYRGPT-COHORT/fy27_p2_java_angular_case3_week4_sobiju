import { IssueStatus, IssuePriority, IssueType } from '../models/issue.model';

/** Display label + backend value for status — uses exact backend enum strings */
export interface SelectOption<T> {
  label: string;
  value: T;
}

export const STATUS_OPTIONS: SelectOption<IssueStatus>[] = [
  { label: 'TO-DO', value: IssueStatus.Open },
  { label: 'Development', value: IssueStatus.InProgress },
  { label: 'Testing', value: IssueStatus.Resolved },
  { label: 'Completed', value: IssueStatus.Closed }
];

export const PRIORITY_OPTIONS: SelectOption<IssuePriority>[] = [
  { label: 'Low', value: IssuePriority.Low },
  { label: 'Medium', value: IssuePriority.Medium },
  { label: 'High', value: IssuePriority.High },
  { label: 'Critical', value: IssuePriority.Critical }
];

export const TYPE_OPTIONS: SelectOption<IssueType>[] = [
  { label: 'Bug', value: IssueType.Bug },
  { label: 'Task', value: IssueType.Task },
  { label: 'Story', value: IssueType.Story }
];

/** Display labels for status used in Kanban columns */
export const STATUS_LABEL_MAP: Record<IssueStatus, string> = {
  [IssueStatus.Open]: 'TO-DO',
  [IssueStatus.InProgress]: 'Development',
  [IssueStatus.Resolved]: 'Testing',
  [IssueStatus.Closed]: 'Completed'
};

/** CSS class suffix for column header colors */
export const STATUS_COLOR_MAP: Record<IssueStatus, string> = {
  [IssueStatus.Open]: 'open',
  [IssueStatus.InProgress]: 'in-progress',
  [IssueStatus.Resolved]: 'resolved',
  [IssueStatus.Closed]: 'closed'
};

/** Ordered list of statuses for Kanban column display */
export const KANBAN_COLUMNS: IssueStatus[] = [
  IssueStatus.Open,
  IssueStatus.InProgress,
  IssueStatus.Resolved,
  IssueStatus.Closed
];

/** Prime numbers for story point validation */
export const PRIME_NUMBERS = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];

/** Validate that a value is a recognized prime story point */
export function isValidStoryPoint(value: number | null | undefined): boolean {
  if (value == null) return true; // optional field
  return PRIME_NUMBERS.includes(value);
}
