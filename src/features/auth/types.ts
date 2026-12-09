// TODO: match these types and the endpoints in api/ with the backend (Swagger)
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  country: string
  language: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}
