import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import upload from "../middleware/upload.middleware";
import {
    getUsersController,
    createUserController,
    updateUserController,
    deleteUserController,
} from "../controllers/user.controller";

const router = Router();

// Hanya ADMIN dan MARKETING yang boleh mengelola akun pengguna (termasuk membuat akun untuk Department)
router.get("/", authenticateToken, requireRole(["ADMIN", "MARKETING"]), getUsersController);
router.post("/", authenticateToken, requireRole(["ADMIN", "MARKETING"]), upload.single("profilePicture"), createUserController);
router.put("/:id", authenticateToken, requireRole(["ADMIN", "MARKETING"]), upload.single("profilePicture"), updateUserController);
router.delete("/:id", authenticateToken, requireRole(["ADMIN", "MARKETING"]), deleteUserController);

export default router;
