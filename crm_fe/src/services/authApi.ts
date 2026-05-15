import axiosInstance from './axiosInstance';
import type { User } from '../types/auth';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOtpRequest {
  otp: string;
}

export interface ResetPasswordRequest {
  password: string;
  confirmPassword: string;
}

export interface ForgotPasswordResponse {
  flow: string;
}

export interface SetupPasswordRequest {
  newPassword: string;
  confirmPassword: string;
}

const authApi = {
  /**
   * Login user
   */
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await axiosInstance.post('/auth/login', {
      username,
      password,
    } as LoginRequest);
    return response.data.data;
  },

  getMe: async (): Promise<User> => {
    const response = await axiosInstance.get('/auth/me');
    return response.data.data;
  },

  /**
   * Step 1: Request forgot password - gửi OTP tới email
   */
  forgotPassword: async (email: string): Promise<ForgotPasswordResponse> => {
    const response = await axiosInstance.post('/auth/forgot-password', {
      email,
    } as ForgotPasswordRequest);
    return response.data.data;
  },

  /**
   * Step 2: Verify OTP code
   */
  verifyOtp: async (flowId: string, otp: string): Promise<void> => {
    await axiosInstance.post(
      `/auth/verify-otp?flow=${flowId}`,
      {
        otp,
      } as VerifyOtpRequest
    );
  },

  /**
   * Step 3: Reset password
   */
  resetPassword: async (
    flowId: string,
    password: string,
    confirmPassword: string
  ): Promise<void> => {
    await axiosInstance.post(
      `/auth/reset-password?flow=${flowId}`,
      {
        password,
        confirmPassword,
      } as ResetPasswordRequest
    );
  },

  /**
   * First-time setup password
   */
  setupPassword: async (
    token: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<void> => {
    await axiosInstance.post(
      `/auth/setup-password?token=${token}`,
      {
        newPassword,
        confirmPassword,
      } as SetupPasswordRequest
    );
  },
};

export default authApi;
