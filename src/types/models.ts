/**
 * Type Definitions
 * Define interfaces for API responses and data models
 */

// User Model — extended with Astrea fields
export interface User {
  id: number;
  name: string;
  email: string;
  email_verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
  // Astrea-specific fields
  phone?: string | null;
  org_id?: number | null;
  organization?: { id: number; name: string; slug: string } | null;
  roles?: string[];
  permissions?: string[];
  sites?: { id: number; name: string }[];
  has_app_access?: boolean;
}

// Login Response
export interface LoginResponse {
  token: string;
  user: User;
  message?: string;
}

// API Error Response
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

// Generic API Response
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  meta?: {
    current_page?: number;
    total?: number;
    per_page?: number;
    last_page?: number;
  };
}

// Pagination Meta
export interface PaginationMeta {
  current_page: number;
  from: number;
  to: number;
  total: number;
  per_page: number;
  last_page: number;
}

// Paginated Response
export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links?: {
    first?: string;
    last?: string;
    prev?: string | null;
    next?: string | null;
  };
}
