import api from '../lib/api';

export interface Venue {
    id: string;
    name: string;
    createdAt: string;
}

export const venueService = {
    getAll: async (): Promise<Venue[]> => {
        const res = await api.get('/venues');
        return res.data.data;
    },

    create: async (name: string): Promise<Venue> => {
        const res = await api.post('/venues', { name });
        return res.data.data;
    },

    update: async (id: string, name: string): Promise<Venue> => {
        const res = await api.put(`/venues/${id}`, { name });
        return res.data.data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`/venues/${id}`);
    },
};