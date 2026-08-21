/** User role enum — matches backend UserRole values exactly */
export enum UserRole {
  ProjectOwner = 'project_owner',
  Assignee = 'assignee'
}

/** DTO returned by login and signup */
export interface UserResponse {
  userId: number;
  name: string;
  email: string;
  profile: string;
  role: UserRole;
}

/** Request body for signup POST /api/users */
export interface UserRequest {
  name: string;
  email: string;
  password: string;
  profile?: string;
  role: UserRole;
}

/** Request body for login POST /api/users/login */
export interface LoginRequest {
  email: string;
  password: string;
}

/** Sanitized session object stored in sessionStorage (no password) */
export interface SessionUser {
  userId: number;
  name: string;
  email: string;
  profile: string;
  role: UserRole;
}
