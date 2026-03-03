import { Router } from "express";
import { SpaceController } from "../controllers/space.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";

const router = Router();

router.use(isAuthenticated);

router.post("/", SpaceController.createSpace);
router.get("/my-spaces", SpaceController.getUserSpaces);
router.get("/:id", SpaceController.getSpaceById);
router.post("/join", SpaceController.joinSpace);
router.post("/:id/leave", SpaceController.leaveSpace);
router.delete("/:id", SpaceController.deleteSpace);

export default router;
