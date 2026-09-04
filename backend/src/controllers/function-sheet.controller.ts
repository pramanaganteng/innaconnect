import { Request, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
    getAllFunctionSheets,
    createFunctionSheet,
    getFunctionSheetById,
    updateFunctionSheet,
    deleteFunctionSheet,
} from "../services/function-sheet.service";
import { maybeCreateDistributionLogs } from "../services/distribution.service";
import { supabase, PDF_BUCKET } from "../config/supabase"; // 🆕 baru

// 🆕 Helper: upload buffer file ke Supabase Storage, kembalikan public URL-nya
async function uploadPdfToSupabase(file: Express.Multer.File): Promise<string> {
    const fileName = `${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`;

    const { error } = await supabase.storage
        .from(PDF_BUCKET)
        .upload(fileName, file.buffer, {
            contentType: "application/pdf",
            upsert: false,
        });

    if (error) {
        throw new Error(`Gagal upload PDF ke Supabase: ${error.message}`);
    }

    const { data } = supabase.storage.from(PDF_BUCKET).getPublicUrl(fileName);
    return data.publicUrl;
}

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

        // 🔄 SEBELUMNYA: pdfFile = req.file ? req.file.path : null (path lokal)
        // 🔄 SEKARANG: upload dulu ke Supabase Storage, simpan URL publiknya
        let pdfFile: string | null = null;
        if (req.file) {
            pdfFile = await uploadPdfToSupabase(req.file);
        }

        const cleanVenueId = venueId && venueId.trim() !== "" ? venueId : null;

        const data = await createFunctionSheet({
            title,
            clientName,
            eventType,
            eventDate: new Date(eventDate),
            venueId: cleanVenueId,
            pdfFile,
            notes,
            createdById: req.user!.userId,
        });

        try {
            await maybeCreateDistributionLogs(data.id);
        } catch (distError) {
            console.error("Gagal membuat checklist distribusi otomatis:", distError);
        }

        res.status(201).json({
            success: true,
            message: "Function Sheet berhasil dibuat",
            data,
        });
    } catch (error) {
        console.error("CREATE ERROR:", error);
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal membuat Function Sheet",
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

        // 🔄 Kalau ada file PDF baru diupload, upload ke Supabase Storage dulu.
        // Kalau tidak ada file baru, JANGAN sentuh pdfFile yang sudah ada.
        let newPdfFile: string | undefined = undefined;
        if (req.file) {
            newPdfFile = await uploadPdfToSupabase(req.file);
        }

        const cleanVenueId = venueId && venueId.trim() !== "" ? venueId : null;

        const data = await updateFunctionSheet(id, {
            title,
            clientName,
            eventType,
            eventDate: new Date(eventDate),
            venueId: cleanVenueId,
            ...(newPdfFile !== undefined ? { pdfFile: newPdfFile } : {}),
            notes,
            createdById: req.user!.userId,
        });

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
            message: error instanceof Error ? error.message : "Gagal mengupdate Function Sheet",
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

// 🔄 SEBELUMNYA: baca file dari disk lokal pakai fs.existsSync + res.download()
// 🔄 SEKARANG: pdfFile sudah berupa URL publik Supabase, jadi tinggal redirect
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

        if (!functionSheet.pdfFile) {
            return res.status(400).json({
                success: false,
                message: "PDF belum diupload untuk sheet ini",
            });
        }

        // pdfFile sekarang adalah URL Supabase Storage, redirect browser ke sana
        return res.redirect(functionSheet.pdfFile);
    } catch (error) {
        console.error("DOWNLOAD ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Gagal mendownload PDF",
        })
    }
}