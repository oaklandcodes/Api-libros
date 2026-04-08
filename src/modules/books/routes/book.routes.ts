import { Router } from "express";

import { requireAuth } from "../../../middlewares/auth.middleware";
import { BookController } from "../controllers/book.controller";
import { PostgresBookRepository } from "../repositories/postgres.repository";
import { BookService } from "../services/book.service";

const repository = new PostgresBookRepository();
const bookService = new BookService(repository);
const bookController = new BookController(bookService);

const router = Router();

// Rutas de la coleccion /books
router.get("/", bookController.getAll);
router.post("/", requireAuth, bookController.createBook);

// Ruta de un libro especifico /books/:id
router.get("/:id", bookController.getBookById);
router.patch("/:id", requireAuth, bookController.updateBook);
router.delete("/:id", requireAuth, bookController.deleteBook);

export default router;