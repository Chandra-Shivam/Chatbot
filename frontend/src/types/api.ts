export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
}

export interface ApiError {
  detail: string;
  status_code: number;
}

export interface HealthCheck {
  status: string;
  service: string;
}
