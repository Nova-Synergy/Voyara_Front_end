// TODO: match these types and the endpoints in api/ with the backend (Swagger)
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  refreshToken?: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

export interface RegisteredUserResponse {
  id: string
  fullName: string
  email: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}
