import { Router } from "express";
import { isAuthenticated } from "../middlewares/auth.middleware";
import { TaskController } from "../controllers/task.controller";

const router = Router();

router.use(isAuthenticated);

router.get("/space/:spaceId", TaskController.getSpaceTasks);
router.get("/members/:spaceId", TaskController.getMembersForAssignedTo);
router.post("/:spaceId", TaskController.createTask);
router.put("/:taskId", TaskController.updateTask);
router.put("/:taskId/status", TaskController.changeTaskStatus);
router.delete("/:taskId", TaskController.deleteTask);

export default router;
