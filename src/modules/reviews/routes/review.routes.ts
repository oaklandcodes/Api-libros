import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.middleware";
import { ReviewController } from "../controllers/review.controller";
import { PostgresReviewRepository } from "../repositories/postgres.review.repository";
import { ReviewService } from "../services/review.service";

const repository = new PostgresReviewRepository();
const reviewService = new ReviewService(repository);
const reviewController = new ReviewController(reviewService);

const router = Router();

/**
 * @openapi
 * /books/{bookId}/reviews:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: Lista las reviews de un libro (respeta visibilidad según sesión)
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Reviews y rating promedio del libro
 */
router.get("/:bookId/reviews", requireAuth, reviewController.getBookReviews);

/**
 * @openapi
 * /books/{bookId}/reviews:
 *   post:
 *     tags:
 *       - Reviews
 *     summary: Crea o actualiza la review propia para un libro
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rating
 *             properties:
 *               rating:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 5
 *               text:
 *                 type: string
 *                 maxLength: 1000
 *               visibility:
 *                 type: string
 *                 enum: [PUBLIC, FRIENDS_ONLY, PRIVATE]
 *                 default: PUBLIC
 *     responses:
 *       200:
 *         description: Review creada o actualizada
 *       400:
 *         description: Body invalido
 *       401:
 *         description: Token invalido o ausente
 */
router.post("/:bookId/reviews", requireAuth, reviewController.upsertReview);

/**
 * @openapi
 * /books/{bookId}/reviews/me:
 *   delete:
 *     tags:
 *       - Reviews
 *     summary: Elimina la review propia de un libro
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Review eliminada
 *       401:
 *         description: Token invalido o ausente
 *       404:
 *         description: Review no encontrada
 */
router.delete("/:bookId/reviews/me", requireAuth, reviewController.deleteReview);

export default router;

export { reviewController };
