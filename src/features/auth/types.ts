// TODO: match these types and the endpoint in api/login.ts with the backend (Swagger)
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
}
