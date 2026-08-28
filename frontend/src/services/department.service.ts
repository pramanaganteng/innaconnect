import api from '../lib/api';

export interface Department {
    id: string;
    name: string;
    createdAt: string;
}

export const departmentService = {
    getAll: async (): Promise<Department[]> => {
        const res = await api.get('/departments');
        return res.data.data;
    },

    create: async (name: string): Promise<Department> => {
        const res = await api.post('/departments', { name });
        return res.data.data;
    },

    update: async (id: string, name: string): Promise<Department> => {
        const res = await api.put(`/departments/${id}`, { name });
        return res.data.data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/departments/${id}`);
    },
};