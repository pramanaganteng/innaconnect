import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { requireRole } from "../middleware/role.middleware";
import {
    getVenuesController,
    createVenueController,
    updateVenueController,
    deleteVenueController,
} from "../controllers/venue.controller";

const router = Router();

// Siapa saja yang sudah login boleh LIHAT daftar venue (dropdown saat upload sheet)
router.get("/", authenticateToken, getVenuesController);

// MARKETING dan ADMIN boleh tambah / ubah / hapus venue
router.post("/", authenticateToken, requireRole(["ADMIN", "MARKETING"]), createVenueController);
router.put("/:id", authenticateToken, requireRole(["ADMIN", "MARKETING"]), updateVenueController);
router.delete("/:id", authenticateToken, requireRole(["ADMIN", "MARKETING"]), deleteVenueController);

export default router;