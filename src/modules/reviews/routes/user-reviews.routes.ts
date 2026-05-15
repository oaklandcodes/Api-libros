import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.middleware";
import { reviewController } from "./review.routes";

const router = Router();

/**
 * @openapi
 * /reviews/mine:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: Devuelve todas las reviews del usuario autenticado (con datos del libro)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reviews propias
 *       401:
 *         description: Token invalido o ausente
 */
router.get("/mine", requireAuth, reviewController.getMyReviews);

export default router;
