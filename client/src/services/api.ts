import type {
  Employee,
  EmployeeFormPayload,
  EmployeesResponse,
  FilterState,
} from '../types/employee';

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string>;

  constructor(message: string, status: number, errors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data.error || `Request failed with status ${response.status}`,
      response.status,
      data.errors
    );
  }
  return data as T;
}

export async function fetchEmployees(filters: FilterState): Promise<EmployeesResponse> {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.department !== 'All') params.set('department', filters.department);
  if (filters.status !== 'All') params.set('status', filters.status);
  if (filters.workMode !== 'All') params.set('workMode', filters.workMode);
  if (filters.employmentType !== 'All') params.set('employmentType', filters.employmentType);
  params.set('sortBy', filters.sortBy);
  params.set('sortOrder', filters.sortOrder);

  return request<EmployeesResponse>(`/api/employees?${params.toString()}`);
}

export async function fetchEmployeeById(id: string): Promise<{ employee: Employee }> {
  return request<{ employee: Employee }>(`/api/employees/${encodeURIComponent(id)}`);
}

export async function createEmployee(
  payload: EmployeeFormPayload
): Promise<{ message: string; employee: Employee }> {
  return request<{ message: string; employee: Employee }>('/api/employees', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateEmployee(
  id: string,
  payload: Partial<EmployeeFormPayload>
): Promise<{ message: string; employee: Employee }> {
  return request<{ message: string; employee: Employee }>(
    `/api/employees/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteEmployee(
  id: string
): Promise<{ message: string; id: string }> {
  return request<{ message: string; id: string }>(
    `/api/employees/${encodeURIComponent(id)}`,
    {
      method: 'DELETE',
    }
  );
}
