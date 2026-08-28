import { Request, Response } from "express";
import {
    getAllVenues,
    createVenue,
    updateVenue,
    deleteVenue,
} from "../services/venue.service";

export async function getVenuesController(req: Request, res: Response) {
    try {
        const venues = await getAllVenues();
        return res.status(200).json({ success: true, data: venues });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengambil data venue",
        });
    }
}

export async function createVenueController(req: Request, res: Response) {
    try {
        const { name } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Nama venue wajib diisi" });
        }
        const venue = await createVenue(name.trim());
        return res.status(201).json({ success: true, message: "Venue berhasil ditambahkan", data: venue });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal menambahkan venue",
        });
    }
}

export async function updateVenueController(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Nama venue wajib diisi" });
        }
        const venue = await updateVenue(id as string, name.trim());
        return res.status(200).json({ success: true, message: "Venue berhasil diubah", data: venue });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengubah venue",
        });
    }
}

export async function deleteVenueController(req: Request, res: Response) {
    try {
        const { id } = req.params;
        await deleteVenue(id as string);
        return res.status(200).json({ success: true, message: "Venue berhasil dihapus" });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal menghapus venue",
        });
    }
}