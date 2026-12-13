import { Router } from "express";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { listOperations, createOperation, changeProjectStatus } from "../controllers/operationsController.js";
import { getProjectChecklist, updateProjectChecklistItem, listProjectMaterials, consumeProjectMaterial } from "../controllers/projectExecutionController.js";
import { listStockMovements, createStockMovement } from "../controllers/inventoryController.js";

const router=Router();
router.use(requireAuth);
router.get("/inventory/movements",listStockMovements);
router.post("/inventory/movements",allowRoles("Admin","Partner"),createStockMovement);
router.get("/projects/:id/checklist",getProjectChecklist);
router.patch("/projects/:id/checklist/:itemId",allowRoles("Admin","Partner"),updateProjectChecklistItem);
router.get("/projects/:id/materials",listProjectMaterials);
router.post("/projects/:id/materials",allowRoles("Admin","Partner"),consumeProjectMaterial);
router.get("/:module",listOperations);
router.post("/:module",allowRoles("Admin","Partner"),createOperation);
router.patch("/projects/:id/status",allowRoles("Admin","Partner"),changeProjectStatus);
export default router;
