import type {
  ApiResponse,
  LoginBody,
  PublicUser,
  SignupBody,
  UpdateProfileBody,
} from "../../shared/types";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

async function request(
  path: string,
  method: "POST" | "PUT",
  data: SignupBody | LoginBody | UpdateProfileBody
): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  let result: ApiResponse;
  try {
    result = (await response.json()) as ApiResponse;
  } catch {
    throw new Error(`The server returned an invalid response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(result.message || `Request failed (HTTP ${response.status}).`);
  }

  return result;
}

export function signup(data: SignupBody): Promise<ApiResponse> {
  return request("/api/signup", "POST", data);
}

export function login(data: LoginBody): Promise<ApiResponse> {
  return request("/api/login", "POST", data);
}

export function updateProfile(data: UpdateProfileBody): Promise<ApiResponse> {
  return request("/api/profile", "PUT", data);
}

export function requireUser(response: ApiResponse): PublicUser {
  if (!response.user) {
    throw new Error("The server response did not include a user profile.");
  }
  return response.user;
}
