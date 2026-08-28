import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
    getAllFunctionSheets,
    createFunctionSheet,
    getFunctionSheetById,
    updateFunctionSheet,
    deleteFunctionSheet,
} from "../services/function-sheet.service";
import { maybeCreateDistributionLogs } from "../services/distribution.service"; // 🆕 baru
import path from "path";
import fs from "fs";


export async function getFunctionSheetsController(
    req: Request,
    res: Response
) {
    try {
        const data = await getAllFunctionSheets();

        res.json({
            success: true,
            data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Gagal mengambil data",
        });
    }
}

export async function createFunctionSheetController(
    req: AuthRequest,
    res: Response
) {
    try {
        const {
            title,
            clientName,
            eventType,
            eventDate,
            venueId,
            notes,
        } = req.body;

        // 🔄 SEBELUMNYA: pdfFile = req.file ? req.file.path : ""
        // 🔄 SEKARANG: null kalau belum ada file (bukan string kosong)
        const pdfFile = req.file ? req.file.path : null;

        // 🆕 venueId dari form bisa "" kalau belum dipilih -> jadi null, bukan string kosong
        const cleanVenueId = venueId && venueId.trim() !== "" ? venueId : null;

        const data = await createFunctionSheet({
            title,
            clientName,
            eventType,
            eventDate: new Date(eventDate),
            venueId: cleanVenueId,
            pdfFile,
            notes,
            createdById: req.user!.id,
        });

        // 🆕 Cek otomatis: kalau venue & PDF sudah lengkap sejak awal,
        // langsung buat checklist distribusi. Kalau belum lengkap (baru
        // "catat order cepat"), fungsi ini akan diam saja (tidak melakukan apa-apa).
        try {
            await maybeCreateDistributionLogs(data.id);
        } catch (distError) {
            // Jangan sampai gagal generate checklist bikin seluruh request gagal.
            console.error("Gagal membuat checklist distribusi otomatis:", distError);
        }

        res.status(201).json({
            success: true,
            message: "Function Sheet berhasil dibuat",
            data, // 🆕 baru: dikembalikan supaya frontend tahu id-nya
        });
    } catch (error) {
        console.error("CREATE ERROR:", error);
        res.status(500).json({
            success: false,
            message: "Gagal membuat Function Sheet",
        });
    }
}

export async function getFunctionSheetByIdController(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params;
        const data = await getFunctionSheetById(id);

        if (!data) {
            return res.status(404).json({
                success: false,
                message: "Function Sheet tidak ditemukan",
            });
        }

        return res.json({
            success: true,
            data,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Gagal mengambil data",
        });
    }
}

export async function updateFunctionSheetController(
    req: AuthRequest,
    res: Response
) {
    try {
        const { id } = req.params as { id: string };

        const {
            title,
            clientName,
            eventType,
            eventDate,
            venueId,
            notes,
        } = req.body;

        // 🆕 Kalau ada file baru diupload saat update (misal melengkapi PDF
        // yang tadinya kosong), pakai file baru itu. Kalau tidak ada file baru
        // yang diupload, JANGAN timpa pdfFile yang sudah ada (biarkan tetap sama).
        const newPdfFile = req.file ? req.file.path : undefined;

        const cleanVenueId = venueId && venueId.trim() !== "" ? venueId : null;

        const data = await updateFunctionSheet(id, {
            title,
            clientName,
            eventType,
            eventDate: new Date(eventDate),
            venueId: cleanVenueId,
            ...(newPdfFile !== undefined ? { pdfFile: newPdfFile } : {}),
            notes,
            createdById: req.user!.id,
        });

        // 🆕 Sama seperti create: cek otomatis apakah sekarang sudah lengkap
        // (misal baru saja melengkapi venue/PDF yang tadinya kosong).
        try {
            await maybeCreateDistributionLogs(id);
        } catch (distError) {
            console.error("Gagal membuat checklist distribusi otomatis:", distError);
        }

        return res.json({
            success: true,
            message: "Function Sheet berhasil diperbaharui",
            data,
        });
    } catch (error) {
        console.error("UPDATE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mengupdate Function Sheet",
        });
    }
}

export async function deleteFunctionSheetController(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params;

        await deleteFunctionSheet(id);

        return res.json({
            success: true,
            message: "Function Sheet berhasil dihapus",
        });
    } catch (error) {
        console.error("DELETE ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal menghapus Function Sheet",
        });
    }
}

export function uploadFunctionSheetController(
    req: Request,
    res: Response
) {
    try {
        return res.status(200).json({
            success: true,
            message: "Upload berhasil",
            file: req.file,
        });
    } catch (error) {
        console.error("UPLOAD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Upload gagal",
        });
    }
}

export async function downloadFunctionSheetController(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params;

        const functionSheet = await getFunctionSheetById(id);

        if (!functionSheet) {
            return res.status(404).json({
                success: false,
                message: "Function Sheet tidak ditemukan",
            });
        }

        // 🆕 PDF mungkin belum diupload (sheet masih "catatan order cepat")
        if (!functionSheet.pdfFile) {
            return res.status(400).json({
                success: false,
                message: "PDF belum diupload untuk sheet ini",
            });
        }

        const filePath = path.resolve(functionSheet.pdfFile);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File PDF tidak ditemukan",
            });
        }

        return res.download(filePath);
    } catch (error) {
        console.error("DOWNLOAD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mendownload PDF",
        })
    }
}