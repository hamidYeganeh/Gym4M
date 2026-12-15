export class ApiError extends Error {
  constructor(readonly status: number) {
    super("API request failed (" + status + ")");
  }
}
export type RequestOptions = {
  signal?: AbortSignal;
  origin?: string;
  cookie?: string;
};
type Options = RequestOptions & {
  method?: "POST" | "PATCH" | "DELETE";
  body?: object;
};
async function send(path: string, options: Options): Promise<Response> {
  const { method, body, origin, cookie, signal } = options;
  const timeout = AbortSignal.timeout(origin ? 5000 : 15000);
  const response = await fetch(origin ? new URL(path, origin) : path, {
    method,
    cache: "no-store",
    redirect: "error",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    headers: {
      ...(method
        ? { "Content-Type": "application/json", "X-Gym4Me-Auth": "1" }
        : {}),
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw new ApiError(response.status);
  return response;
}

export async function request<T>(
  path: string,
  options: Options = {},
): Promise<T> {
  const response = await send(path, options);
  return response.json();
}
export async function postWithoutResponse(
  path: string,
  body?: object,
): Promise<void> {
  await send(path, { method: "POST", body });
}
