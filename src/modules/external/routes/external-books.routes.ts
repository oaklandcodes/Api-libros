import { Router } from "express";

import { ExternalBooksController } from "../controllers/external-books.controller";
import { GoogleBooksService } from "../services/google-books.service";

const googleBooksService = new GoogleBooksService();
const externalBooksController = new ExternalBooksController(googleBooksService);

const router = Router();

/**
 * @openapi
 * /external/books:
 *   get:
 *     tags:
 *       - External Books
 *     summary: Busca libros en Google Books
 *     parameters:
 *       - in: query
 *         name: query
 *         required: true
 *         schema:
 *           type: string
 *         description: Texto de busqueda
 *         example: clean architecture
 *     responses:
 *       200:
 *         description: Lista de resultados externos
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   googleId:
 *                     type: string
 *                   title:
 *                     type: string
 *                   authors:
 *                     type: array
 *                     items:
 *                       type: string
 *                   publisher:
 *                     type: string
 *                   publishedDate:
 *                     type: string
 *                   categories:
 *                     type: array
 *                     items:
 *                       type: string
 *                   thumbnail:
 *                     type: string
 *       400:
 *         description: Query invalido
 */
router.get("/books", externalBooksController.search);

export default router;
