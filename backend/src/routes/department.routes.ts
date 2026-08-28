import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import {
    getDepartmentsController,
    createDepartmentController,
    updateDepartmentController,
    deleteDepartmentController,
} from "../controllers/department.controller";

const router = Router();

// Siapa saja yang sudah login boleh LIHAT daftar departemen (dropdown, dsb)
router.get("/", authenticateToken, getDepartmentsController);

// MARKETING dan ADMIN boleh tambah / ubah / hapus departemen
router.post("/", authenticateToken, requireRole(["ADMIN", "MARKETING"]), createDepartmentController);
router.put("/:id", authenticateToken, requireRole(["ADMIN", "MARKETING"]), updateDepartmentController);
router.delete("/:id", authenticateToken, requireRole(["ADMIN", "MARKETING"]), deleteDepartmentController);

export default router;