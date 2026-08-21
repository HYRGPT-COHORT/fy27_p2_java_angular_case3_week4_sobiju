import { UserRole } from './user.model';

/** Project returned by backend */
export interface ProjectResponse {
  id: number;
  projectName: string;
  projectOwnerId: number;
  startDate: string; // yyyy-MM-dd
  endDate: string;   // yyyy-MM-dd
}

/** Request body for POST/PUT /api/projects */
export interface ProjectRequest {
  projectName: string;
  projectOwnerId: number;
  startDate: string; // yyyy-MM-dd
  endDate: string;   // yyyy-MM-dd
}

/** Owner details embedded in ProjectDetailsResponse */
export interface UserDetailsResponse {
  userId: number;
  name: string;
  email: string;
  profile: string;
  role: string;
}

/** Response from GET /api/projects/{id}/details */
export interface ProjectDetailsResponse {
  project: ProjectResponse;
  owner: UserDetailsResponse;
}
