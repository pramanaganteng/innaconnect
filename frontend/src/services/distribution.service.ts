import api from '../lib/api';
import type { DistributionLog, DistributionStatus, Department } from '../types';

export const distributionService = {
    getBySheetId: async (sheetId: string): Promise<DistributionLog[]> => {
        const res = await api.get(`/${sheetId}/distributions`);
        return res.data.data;
    },

    updateStatus: async (distributionId: string, status: DistributionStatus): Promise<DistributionLog> => {
        const res = await api.patch(`/distributions/${distributionId}`, { status });
        return res.data.data;
    },

    // Ambil daftar semua department (untuk dropdown pilihan)
    getDepartments: async (): Promise<Department[]> => {
        const res = await api.get(`/departments`);
        return res.data.data;
    },

    // Tandai banyak sheet sekaligus terkirim ke department yang dipilih
    bulkMarkDelivered: async (
        functionSheetIds: string[],
        departmentIds: string[],
        notes?: string
    ): Promise<{ count: number }> => {
        const res = await api.patch(`/distributions/bulk-deliver`, {
            functionSheetIds,
            departmentIds,
            notes,
        });
        return res.data.data;
    },
};