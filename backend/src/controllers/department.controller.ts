import { Request, Response } from "express";
import {
    getAllDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
} from "../services/department.service";

export async function getDepartmentsController(req: Request, res: Response) {
    try {
        const departments = await getAllDepartments();
        return res.status(200).json({ success: true, data: departments });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengambil data departemen",
        });
    }
}

export async function createDepartmentController(req: Request, res: Response) {
    try {
        const { name } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Nama departemen wajib diisi" });
        }
        const department = await createDepartment(name.trim());
        return res.status(201).json({ success: true, message: "Departemen berhasil ditambahkan", data: department });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal menambahkan departemen",
        });
    }
}

export async function updateDepartmentController(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { name } = req.body;
        if (!name || !name.trim()) {
            return res.status(400).json({ success: false, message: "Nama departemen wajib diisi" });
        }
        const department = await updateDepartment(id as string, name.trim());
        return res.status(200).json({ success: true, message: "Departemen berhasil diubah", data: department });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengubah departemen",
        });
    }
}

export async function deleteDepartmentController(req: Request, res: Response) {
    try {
        const { id } = req.params;
        await deleteDepartment(id as string);
        return res.status(200).json({ success: true, message: "Departemen berhasil dihapus" });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal menghapus departemen",
        });
    }
}