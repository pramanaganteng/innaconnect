import api from '../lib/api';

export interface User {
    id: string;
    fullName: string;
    email: string;
    profilePicture?: string;
    role: 'ADMIN' | 'MARKETING' | 'DEPARTMENT';
    departmentId: string | null;
    department?: {
        id: string;
        name: string;
    } | null;
    createdAt?: string;
}

export const userService = {
    getAll: async (): Promise<User[]> => {
        const res = await api.get('/users');
        return res.data.data;
    },
    
    create: async (data: FormData): Promise<User> => {
        const res = await api.post('/users', data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data.data;
    },
    
    update: async (id: string, data: FormData): Promise<User> => {
        const res = await api.put(`/users/${id}`, data, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return res.data.data;
    },
    
    remove: async (id: string): Promise<void> => {
        await api.delete(`/users/${id}`);
    }
};
