import axiosInstance from './axiosInstance';

export interface MediaResponse {
  id: string;
  url: string;
  storageKey: string;
  format: string;
  mimeType: string;
  size: number;
}

export const mediaApi = {
  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return axiosInstance
      .post<any>('/media/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then((res) => res.data.data as MediaResponse);
  },
};
