import axios from 'axios';

/**
 * Extract error message từ API response
 */
export function getErrorMessage(error: any): string {
  if (!error) return 'Có lỗi xảy ra';

  // Axios error
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    
    // Validation error có errors map
    if (data?.errors && typeof data.errors === 'object') {
      const errorMessages = Object.values(data.errors as Record<string, string>);
      return errorMessages[0] || data.message || 'Validation failed';
    }

    // Normal error
    return data?.message || error.message || 'Có lỗi xảy ra';
  }

  // Generic error
  return error.message || 'Có lỗi xảy ra';
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!password) {
    errors.push('Mật khẩu không được để trống');
  }
  if (password.length < 6) {
    errors.push('Mật khẩu phải có ít nhất 6 ký tự');
  }
  if (password.length > 100) {
    errors.push('Mật khẩu không được vượt quá 100 ký tự');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format API error response để hiển thị trên UI
 */
export function formatApiError(error: any): {
  message: string;
  fieldErrors?: Record<string, string>;
} {
  if (!error) {
    return { message: 'Có lỗi xảy ra' };
  }

  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    
    return {
      message: data?.message || error.message || 'Có lỗi xảy ra',
      fieldErrors: data?.errors && typeof data.errors === 'object' ? data.errors : undefined,
    };
  }

  return {
    message: error.message || 'Có lỗi xảy ra',
  };
}
