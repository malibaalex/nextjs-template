export type AuthUser = {
  id: string
  email: string
  fullName: string
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED"
  createdAt: string
}

type SignUpInput = {
  email: string
  fullName: string
  password: string
}

type SignInInput = {
  email: string
  password: string
}

export class AuthApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = "AuthApiError"
  }
}

const request = async <T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> => {
  const response = await fetch(endpoint, {
    ...options,
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...options?.headers,
    },
  })

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      body?.message ??
      body?.error?.message ??
      "Something went wrong. Please try again."

    throw new AuthApiError(message, response.status)
  }

  return body as T
}

export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await request<ApiResponse<AuthUser>>("/api/auth/me")

  return response.data
}

export const signUp = async (input: SignUpInput): Promise<AuthUser> => {
  const response = await request<ApiResponse<AuthUser>>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify(input),
  })

  return response.data
}

export const signIn = async (input: SignInInput): Promise<AuthUser> => {
  const response = await request<ApiResponse<AuthUser>>("/api/auth/signin", {
    method: "POST",
    body: JSON.stringify(input),
  })

  return response.data
}

export const refreshSession = async (): Promise<void> => {
  await request<unknown>("/api/auth/refresh", {
    method: "POST",
  })
}

export const signOut = async (): Promise<void> => {
  await request<unknown>("/api/auth/signout", {
    method: "POST",
  })
}
