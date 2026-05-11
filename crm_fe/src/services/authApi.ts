import axiosInstance from './axiosInstance';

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

const authApi = {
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
};

export default authApi;
