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

/**
 * @openapi
 * /books/import:
 *   post:
 *     tags:
 *       - Books
 *     summary: Importa un libro externo y lo guarda en la base de datos local
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Clean Code
 *               author:
 *                 type: string
 *                 example: Robert C. Martin
 *               authors:
 *                 type: array
 *                 items:
 *                   type: string
 *               publisher:
 *                 type: string
 *                 example: Pearson Education
 *               year:
 *                 type: integer
 *                 example: 2008
 *               publishedDate:
 *                 type: string
 *                 example: 2008-08-11
 *               genre:
 *                 type: string
 *                 example: Programming
 *               categories:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Libro importado correctamente
 *       400:
 *         description: Datos invalidos
 *       409:
 *         description: El libro ya existe en la base de datos local
 *       401:
 *         description: Token invalido o ausente
 */
router.post("/import", requireAuth, bookController.importBook);

// Ruta de un libro especifico /books/:id
router.get("/:id", bookController.getBookById);
router.patch("/:id", requireAuth, bookController.updateBook);
router.delete("/:id", requireAuth, bookController.deleteBook);

export default router;