import { Router } from "express";

import { BookController } from "../controllers/book.controller";
import { MemoryBookRepository } from "../repositories/memory.repository";
import { BookService } from "../services/book.service";

const repository = new MemoryBookRepository();
const bookService = new BookService(repository);
const bookController = new BookController(bookService);

const router = Router();

router.get("/", bookController.getAll);
router.post("/", bookController.createBook);
router.get("/:id", bookController.getBookById);
router.patch("/:id", bookController.updateBook);
router.delete("/:id", bookController.deleteBook);

export default router;
