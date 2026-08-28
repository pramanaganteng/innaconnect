import { Request, Response } from "express";
import prisma from "../prisma/prisma";
import bcrypt from "bcrypt";
import { UserRole } from "@prisma/client";

export async function getUsersController(req: Request, res: Response) {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                fullName: true,
                email: true,
                profilePicture: true,
                role: true,
                departmentId: true,
                department: {
                    select: { id: true, name: true }
                },
                createdAt: true,
            },
            orderBy: {
                createdAt: "desc",
            }
        });

        return res.status(200).json({
            success: true,
            data: users,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal mengambil daftar pengguna",
        });
    }
}

export async function createUserController(req: Request, res: Response) {
    try {
        const { fullName, email, password, role, departmentId } = req.body;

        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Semua kolom wajib diisi",
            });
        }

        const existingUser = await prisma.user.findFirst({
            where: { email }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email sudah terdaftar",
            });
        }

        let profilePicture: string | undefined;
        if (req.file) {
            profilePicture = req.file.filename;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                fullName,
                email,
                password: hashedPassword,
                role: role as UserRole,
                departmentId: role === "DEPARTMENT" ? departmentId : null,
                ...(profilePicture && { profilePicture })
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                profilePicture: true,
                role: true,
                departmentId: true,
            }
        });

        return res.status(201).json({
            success: true,
            message: "Pengguna berhasil dibuat",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal membuat pengguna",
        });
    }
}

export async function updateUserController(req: Request, res: Response) {
    try {
        const { id } = req.params;
        const { fullName, email, password, role, departmentId } = req.body;

        const existingUser = await prisma.user.findFirst({
            where: {
                id: { not: id },
                email
            }
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email sudah dipakai oleh pengguna lain",
            });
        }

        const updateData: any = {
            fullName,
            email,
            role: role as UserRole,
            departmentId: role === "DEPARTMENT" ? departmentId : null,
        };

        if (req.file) {
            updateData.profilePicture = req.file.filename;
        }

        if (password && password.trim() !== "") {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const user = await prisma.user.update({
            where: { id },
            data: updateData,
            select: {
                id: true,
                fullName: true,
                email: true,
                profilePicture: true,
                role: true,
                departmentId: true,
            }
        });

        return res.status(200).json({
            success: true,
            message: "Data pengguna berhasil diperbarui",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal memperbarui pengguna",
        });
    }
}

export async function deleteUserController(req: Request, res: Response) {
    try {
        const { id } = req.params;

        // Cegah user menghapus dirinya sendiri jika diperlukan, tapi ini sederhana:
        if (req.user?.userId === id) {
             return res.status(400).json({
                 success: false,
                 message: "Tidak bisa menghapus akun Anda sendiri yang sedang aktif",
             });
        }

        await prisma.user.delete({
            where: { id }
        });

        return res.status(200).json({
            success: true,
            message: "Pengguna berhasil dihapus",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Gagal menghapus pengguna",
        });
    }
}
