import api from '../lib/api';
import type { FunctionSheet } from '../types';

export const functionSheetService = {
  getAll: async (): Promise<FunctionSheet[]> => {
    const res = await api.get('/function-sheets');
    return res.data.data;
  },

  getById: async (id: string): Promise<FunctionSheet> => {
    const res = await api.get(`/function-sheets/${id}`);
    return res.data.data;
  },

  create: async (formData: FormData): Promise<FunctionSheet> => {
    // 🔄 sekarang mengembalikan data sheet yang baru dibuat (backend sudah mengirim `data`)
    const res = await api.post('/function-sheets', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  // Update field teks biasa (title, clientName, eventType, dst) TANPA mengubah file PDF.
  update: async (id: string, data: Partial<FunctionSheet>): Promise<FunctionSheet> => {
    const res = await api.put(`/function-sheets/${id}`, data);
    return res.data.data;
  },

  // 🆕 baru: untuk skenario "lengkapi PDF belakangan" — mengirim FormData
  // (bisa berisi field teks + file pdf sekaligus), karena backend route PUT
  // sekarang juga bisa menerima upload file.
  updateWithFile: async (id: string, formData: FormData): Promise<FunctionSheet> => {
    const res = await api.put(`/function-sheets/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/function-sheets/${id}`);
  },

  // 🔄 SEBELUMNYA: getDownloadUrl mengandalkan ?token= di URL lewat tag <a> biasa,
  // tapi itu tidak lewat Axios sehingga header Authorization tidak ikut terkirim
  // -> backend menolak dengan "token tidak ditemukan".
  // 🆕 SEKARANG: download lewat Axios (otomatis membawa token dari interceptor),
  // lalu file-nya dikonversi jadi blob URL sementara untuk di-download browser.
  download: async (id: string, filename: string): Promise<void> => {
    const res = await api.get(`/function-sheets/${id}/download`, {
      responseType: 'blob',
    });
    const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${filename}.pdf`;
    a.click();
    window.URL.revokeObjectURL(blobUrl);
  },

  // 🆕 baru: fetch blob PDF dan jadikan object URL untuk preview
  getPreviewUrl: async (id: string): Promise<string> => {
    const res = await api.get(`/function-sheets/${id}/download`, {
      responseType: 'blob',
    });
    return window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
  },
};