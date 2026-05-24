import { useCallback } from 'react';
import { FieldErrors, UseFormSetError } from 'react-hook-form';

export const useProductForm = () => {
  const mapBackendErrors = useCallback((error: any, setError: UseFormSetError<any>) => {
    const backendErrors: Record<string, string> | undefined = error?.response?.data?.errors ?? error?.response?.data?.data?.errors;
    if (backendErrors) {
      Object.entries(backendErrors).forEach(([key, value]) => {
        setError(key as any, { message: value as string });
      });
      return true;
    }
    return false;
  }, []);

  return { mapBackendErrors };
};
