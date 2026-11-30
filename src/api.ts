import type { Progress } from "./domain";
export type Account = {
  id: string;
  name: string;
  email: string | null;
  phoneNumber: string | null;
  providers: string[];
  firebaseUid?: string | null;
};
export type AccountSession = {
  user: Account;
  name: string;
  progress: Progress;
  revision: number;
};
export type AuthConfig = {
  google: boolean;
  phone: boolean;
  firebase: {
    projectId: string;
    apiKey: string;
    authDomain: string;
    appId?: string;
  } | null;
  ai: boolean;
};
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
export async function api<T = AccountSession>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch("/api" + path, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw new ApiError(
      "Account service is unavailable. Please try again shortly.",
      503,
    );
  const data = await response.json();
  if (!response.ok)
    throw new ApiError(data.error || "Request failed.", response.status);
  return data as T;
}
