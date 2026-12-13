import { Router } from "express";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { listOperations, createOperation, changeProjectStatus } from "../controllers/operationsController.js";
const router=Router();
router.use(requireAuth);
router.get("/:module",listOperations);
router.post("/:module",allowRoles("Admin","Partner"),createOperation);
router.patch("/projects/:id/status",allowRoles("Admin","Partner"),changeProjectStatus);
export default router;
