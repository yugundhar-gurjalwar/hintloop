type ErrorBody = {
  error?: { code?: string; message?: string; fields?: { path: string; message: string }[] };
};

/** An error from the API. `fields` maps a field name to its message, for showing beside inputs. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** Calls the API. The browser sends the session cookie by itself, because the API is on the same origin. */
export async function api<T>(method: "GET" | "POST" | "PATCH", path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }

  if (res.status === 204) return undefined as T;

  const data: unknown = await res.json().catch(() => null);
  if (res.ok) return data as T;

  const error = (data as ErrorBody | null)?.error;
  const fields: Record<string, string> = {};
  for (const field of error?.fields ?? []) fields[field.path] ??= field.message;
  throw new ApiError(res.status, error?.message ?? "Something went wrong. Please try again.", fields);
}
