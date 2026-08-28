import { Request, Response } from "express";
import {
    getDistributionsBySheetId,
    updateDistributionStatus,
    getAllDepartments,
    bulkMarkDelivered,
} from "../services/distribution.service";

export async function getDistributionsController(req: Request, res: Response) {
    try {
        const { sheetId } = req.params;
        const distributions = await getDistributionsBySheetId(sheetId as string);

        return res.status(200).json({
            success: true,
            message: "Data distribusi berhasil diambil",
            data: distributions,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengambil data distribusi",
        });
    }
}

export async function updateDistributionController(req: Request, res: Response) {
    console.log("🔥 MASUK KE updateDistributionController 🔥", req.params);
    try {
        const { id } = req.params;
        const { status, notes } = req.body;

        if (status !== "PENDING" && status !== "DELIVERED") {
            return res.status(400).json({
                success: false,
                message: "Status harus PENDING atau DELIVERED",
            });
        }

        const updated = await updateDistributionStatus(id as string, status, notes);

        return res.status(200).json({
            success: true,
            message:
                status === "DELIVERED"
                    ? "Ditandai sudah terkirim"
                    : "Ditandai belum terkirim",
            data: updated,
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal update status distribusi",
        });
    }
}

export async function getDepartmentsController(req: Request, res: Response) {
    try {
        const departments = await getAllDepartments();

        return res.status(200).json({
            success: true,
            message: "Data departemen berhasil diambil",
            data: departments,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengambil data departemen",
        });
    }
}

export async function bulkUpdateDistributionController(req: Request, res: Response) {
    console.log("🚀 MASUK KE bulkUpdateDistributionController 🚀", req.body);
    try {
        const { functionSheetIds, departmentIds, notes } = req.body;

        if (!Array.isArray(functionSheetIds) || functionSheetIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Pilih minimal satu Function Sheet",
            });
        }

        if (!Array.isArray(departmentIds) || departmentIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Pilih minimal satu department",
            });
        }

        const result = await bulkMarkDelivered(functionSheetIds, departmentIds, notes);

        return res.status(200).json({
            success: true,
            message: `${result.count} checklist ditandai sudah diantar`,
            data: result,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal update massal",
        });
    }
}