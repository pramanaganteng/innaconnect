import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth.middleware";

/**
 * Dipakai SETELAH authenticateToken.
 * Contoh: router.post("/", authenticateToken, requireRole(["ADMIN"]), createController)
 *
 * Kalau req.user belum ada (harusnya sudah diisi authenticateToken) atau
 * role user tidak termasuk yang diizinkan, request ditolak dengan 403.
 */
export function requireRole(allowedRoles: string[]) {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        const role = req.user?.role;

        if (!role) {
            return res.status(401).json({
                success: false,
                message: "Tidak terautentikasi",
            });
        }

        if (!allowedRoles.includes(role)) {
            return res.status(403).json({
                success: false,
                message: "Anda tidak memiliki akses untuk melakukan ini",
            });
        }

        next();
    };
}