import { Request, Response } from "express";
import prisma from "../prisma/prisma";
import bcrypt from "bcrypt";
import { UserRole } from "@prisma/client";

/**
 * GET /users
 * Mengambil semua data pengguna
 */
export async function getUsersController(
    req: Request,
    res: Response
) {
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
                    select: {
                        id: true,
                        name: true,
                    },
                },
                createdAt: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return res.status(200).json({
            success: true,
            data: users,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Gagal mengambil daftar pengguna",
        });
    }
}

/**
 * POST /users
 * Membuat pengguna baru
 */
export async function createUserController(
    req: Request,
    res: Response
) {
    try {
        const {
            fullName,
            email,
            password,
            role,
            departmentId,
        } = req.body;

        // Validasi input wajib
        if (!fullName || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: "Semua kolom wajib diisi",
            });
        }

        // Cek apakah email sudah terdaftar
        const existingUser = await prisma.user.findFirst({
            where: {
                email,
            },
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email sudah terdaftar",
            });
        }

        // Profile picture
        let profilePicture: string | undefined;

        if (req.file) {
            profilePicture = req.file.filename;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Buat user
        const user = await prisma.user.create({
            data: {
                fullName,
                email,
                password: hashedPassword,
                role: role as UserRole,
                departmentId:
                    role === "DEPARTMENT"
                        ? departmentId
                        : null,

                ...(profilePicture && {
                    profilePicture,
                }),
            },

            select: {
                id: true,
                fullName: true,
                email: true,
                profilePicture: true,
                role: true,
                departmentId: true,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Pengguna berhasil dibuat",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Gagal membuat pengguna",
        });
    }
}

/**
 * PUT /users/:id
 * Memperbarui data pengguna
 */
export async function updateUserController(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params;

        const {
            fullName,
            email,
            password,
            role,
            departmentId,
        } = req.body;

        // Cek email dipakai user lain atau tidak
        const existingUser = await prisma.user.findFirst({
            where: {
                id: {
                    not: id,
                },
                email,
            },
        });

        if (existingUser) {
            return res.status(400).json({
                success: false,
                message:
                    "Email sudah dipakai oleh pengguna lain",
            });
        }

        // Data yang akan diperbarui
        const updateData: {
            fullName: string;
            email: string;
            role: UserRole;
            departmentId: string | null;
            profilePicture?: string;
            password?: string;
        } = {
            fullName,
            email,
            role: role as UserRole,
            departmentId:
                role === "DEPARTMENT"
                    ? departmentId
                    : null,
        };

        // Jika upload foto baru
        if (req.file) {
            updateData.profilePicture = req.file.filename;
        }

        // Jika password diisi, hash password baru
        if (
            password &&
            password.trim() !== ""
        ) {
            updateData.password =
                await bcrypt.hash(password, 10);
        }

        // Update user
        const user = await prisma.user.update({
            where: {
                id,
            },

            data: updateData,

            select: {
                id: true,
                fullName: true,
                email: true,
                profilePicture: true,
                role: true,
                departmentId: true,
            },
        });

        return res.status(200).json({
            success: true,
            message:
                "Data pengguna berhasil diperbarui",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Gagal memperbarui pengguna",
        });
    }
}

/**
 * DELETE /users/:id
 * Menghapus pengguna
 */
export async function deleteUserController(
    req: Request<{ id: string }>,
    res: Response
) {
    try {
        const { id } = req.params;

        // Mencegah user menghapus akun sendiri
        if (req.user?.userId === id) {
            return res.status(400).json({
                success: false,
                message:
                    "Tidak bisa menghapus akun Anda sendiri yang sedang aktif",
            });
        }

        // Hapus user
        await prisma.user.delete({
            where: {
                id,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Pengguna berhasil dihapus",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message:
                error instanceof Error
                    ? error.message
                    : "Gagal menghapus pengguna",
        });
    }
}