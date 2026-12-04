export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly errors?: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    errors?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('X-Requested-With')) {
    headers.set('X-Requested-With', 'CompetitiveCoders');
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const errObj = (payload && typeof payload === 'object' ? payload : {}) as {
      error?: string;
      message?: string;
      errors?: Record<string, string>;
    };
    throw new ApiError(
      response.status,
      errObj.error ?? 'API_ERROR',
      errObj.message ?? `Request failed with status ${response.status}`,
      errObj.errors
    );
  }

  return payload as T;
}
