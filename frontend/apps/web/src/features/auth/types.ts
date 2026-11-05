export interface LoginCredentials {
  identifier: string; // email or phone
  otpCode?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  step: "credentials" | "otp";
}
