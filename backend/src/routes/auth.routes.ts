import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";
import upload from "../lib/multer";
import { isAuthenticated } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", AuthController.getCurrentUser);
router.post("/register", upload.single("avatar"), AuthController.register);
router.post("/login", AuthController.login);
router.post("/logout", isAuthenticated, AuthController.logout);

export default router;
