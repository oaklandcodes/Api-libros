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

/**
 * @openapi
 * /shelf:
 *   post:
 *     tags:
 *       - Shelf
 *     summary: Agrega un libro a la estanteria del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - bookId
 *             properties:
 *               bookId:
 *                 type: string
 *                 format: uuid
 *                 example: b7ac305a-0073-4bc2-8997-a5af0f87eea4
 *     responses:
 *       201:
 *         description: Libro agregado a shelf
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 userId:
 *                   type: string
 *                 bookId:
 *                   type: string
 *                 status:
 *                   type: string
 *                   enum: [TO_READ, READING, READ]
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Token invalido o ausente
 *       400:
 *         description: Body invalido
 */
router.post("/", shelfController.addBook);

/**
 * @openapi
 * /shelf/{bookId}:
 *   patch:
 *     tags:
 *       - Shelf
 *     summary: Actualiza el estado de un libro en la estanteria del usuario
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del libro en la estanteria
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [TO_READ, READING, READ]
 *                 example: READING
 *     responses:
 *       200:
 *         description: Estado actualizado correctamente
 *       401:
 *         description: Token invalido o ausente
 *       404:
 *         description: Libro no encontrado en la estanteria del usuario
 */
router.patch("/:bookId", shelfController.updateStatus);

/**
 * @openapi
 * /shelf/{bookId}:
 *   delete:
 *     tags:
 *       - Shelf
 *     summary: Elimina un libro de la estanteria del usuario
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del libro a eliminar de la estanteria
 *     responses:
 *       204:
 *         description: Libro eliminado de shelf
 *       401:
 *         description: Token invalido o ausente
 *       404:
 *         description: Libro no encontrado en la estanteria del usuario
 */
router.delete("/:bookId", shelfController.deleteBook);

/**
 * @openapi
 * /shelf:
 *   get:
 *     tags:
 *       - Shelf
 *     summary: Lista la estanteria del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de libros en la estanteria
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   status:
 *                     type: string
 *                     enum: [TO_READ, READING, READ]
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *                   updatedAt:
 *                     type: string
 *                     format: date-time
 *                   book:
 *                     type: object
 *                     properties:
 *                       title:
 *                         type: string
 *                       author:
 *                         type: string
 *                       publisher:
 *                         type: string
 *                       year:
 *                         type: integer
 *                       genre:
 *                         type: string
 *       401:
 *         description: Token invalido o ausente
 */
router.get("/", shelfController.getShelf);

export default router;
