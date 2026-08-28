import { Router } from "express";
import upload from "../middleware/upload.middleware";
import { authenticateToken } from "../middleware/auth.middleware";
import {
    getFunctionSheetsController,
    createFunctionSheetController,
    getFunctionSheetByIdController,
    updateFunctionSheetController,
    deleteFunctionSheetController,
    uploadFunctionSheetController,
    downloadFunctionSheetController,
} from "../controllers/function-sheet.controller";

const router = Router();

router.get("/", authenticateToken, getFunctionSheetsController);
router.post("/", authenticateToken, upload.single("pdf"), createFunctionSheetController);

router.post("/upload", authenticateToken, upload.single("pdf"), uploadFunctionSheetController);

router.get("/:id", authenticateToken, getFunctionSheetByIdController);

// 🔄 ditambahkan upload.single("pdf") supaya bisa melengkapi/mengganti PDF saat update
// (skenario: sheet dibuat dulu tanpa PDF, dilengkapi belakangan)
router.put("/:id", authenticateToken, upload.single("pdf"), updateFunctionSheetController);

router.delete("/:id", authenticateToken, deleteFunctionSheetController);
router.get("/:id/download", authenticateToken, downloadFunctionSheetController);

export default router;