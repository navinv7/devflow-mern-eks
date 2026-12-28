import { Router } from "express";
import { getTasks, createTask, updateTask, deleteTask, getStats } from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);
router.get("/stats", getStats);
router.route("/").get(getTasks).post(createTask);
router.route("/:id").patch(updateTask).delete(deleteTask);

export default router;
