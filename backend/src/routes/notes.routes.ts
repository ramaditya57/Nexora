import { Router } from "express";
import { NotesController } from "../controllers/notes.controller";
import { isAuthenticated } from "../middlewares/auth.middleware";

const router = Router();

router.use(isAuthenticated);

router.get("/space/:spaceId", NotesController.getSpaceNotes);
router.post("/:spaceId", NotesController.createNote);
router.put("/:noteId", NotesController.updateNote);
router.delete("/:noteId", NotesController.deleteNote);

export default router;
