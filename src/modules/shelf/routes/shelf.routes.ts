import { Router } from "express";

import { requireAuth } from "../../../middlewares/auth.middleware";
import { ShelfController } from "../controllers/shelf.controller";
import { PostgresShelfRepository } from "../repositories/postgres.repository";
import { ShelfService } from "../services/shelf.service";

const repository = new PostgresShelfRepository();
const shelfService = new ShelfService(repository);
const shelfController = new ShelfController(shelfService);

const router = Router();

router.use(requireAuth);

router.post("/", shelfController.addBook);
router.patch("/:bookId", shelfController.updateStatus);
router.get("/", shelfController.getShelf);

export default router;
