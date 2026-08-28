import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import {
    getDistributionsController,
    updateDistributionController,
    getDepartmentsController,
    bulkUpdateDistributionController,
} from "../controllers/distribution.controller";

const router = Router();

router.get("/departments", authenticateToken, getDepartmentsController);
router.get("/:sheetId/distributions", authenticateToken, getDistributionsController);

router.patch("/distributions/bulk-deliver", authenticateToken, bulkUpdateDistributionController);

router.patch("/distributions/:id", authenticateToken, updateDistributionController);

export default router;