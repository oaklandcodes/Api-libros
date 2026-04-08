import { Router } from "express";

import { requireAuth } from "../../../middlewares/auth.middleware";
import { BookController } from "../controllers/book.controller";
import { MemoryBookRepository } from "../repositories/memory.repository";
import { BookService } from "../services/book.service";

const repository = new MemoryBookRepository();
const bookService = new BookService(repository);
const bookController = new BookController(bookService);

const router = Router();

router.get("/", bookController.getAll);
router.post("/", requireAuth, bookController.createBook);
router.get("/:id", bookController.getBookById);
router.patch("/:id", requireAuth, bookController.updateBook);
router.delete("/:id", requireAuth, bookController.deleteBook);

export default router;
