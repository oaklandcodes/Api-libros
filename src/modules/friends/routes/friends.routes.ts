import { Router } from "express";
import { requireAuth } from "../../../middlewares/auth.middleware";
import { FriendsController } from "../controllers/friends.controller";
import { PostgresFriendsRepository } from "../repositories/postgres.friends.repository";
import { FriendsService } from "../services/friends.service";

const repository = new PostgresFriendsRepository();
const friendsService = new FriendsService(repository);
const friendsController = new FriendsController(friendsService);

const router = Router();

/**
 * @openapi
 * /friends/invite:
 *   post:
 *     tags:
 *       - Friends
 *     summary: Genera un link de invitacion de amistad (max 10 activos)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Token e invitacion generados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   format: uuid
 *                 expiresAt:
 *                   type: string
 *                   format: date-time
 *       401:
 *         description: Token invalido o ausente
 *       409:
 *         description: Limite de invitaciones activas alcanzado
 */
router.post("/invite", requireAuth, friendsController.generateInvite);

/**
 * @openapi
 * /friends/invite/{token}:
 *   get:
 *     tags:
 *       - Friends
 *     summary: Obtiene info publica del invitador (sin autenticacion)
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Datos publicos del invitador
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 senderName:
 *                   type: string
 *                 expiresAt:
 *                   type: string
 *                   format: date-time
 *                 isExpired:
 *                   type: boolean
 *                 isUsed:
 *                   type: boolean
 *       404:
 *         description: Invitacion no encontrada
 */
router.get("/invite/:token", friendsController.getInviteInfo);

/**
 * @openapi
 * /friends/invite/{token}/accept:
 *   post:
 *     tags:
 *       - Friends
 *     summary: Acepta una invitacion de amistad
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Amistad creada
 *       401:
 *         description: Token invalido o ausente
 *       404:
 *         description: Invitacion no encontrada
 *       409:
 *         description: Invitacion expirada, ya usada, o ya son amigos
 */
router.post("/invite/:token/accept", requireAuth, friendsController.acceptInvite);

/**
 * @openapi
 * /friends:
 *   get:
 *     tags:
 *       - Friends
 *     summary: Lista los amigos del usuario autenticado
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de amigos
 *       401:
 *         description: Token invalido o ausente
 */
router.get("/", requireAuth, friendsController.getFriends);

/**
 * @openapi
 * /friends/{friendId}:
 *   delete:
 *     tags:
 *       - Friends
 *     summary: Elimina una amistad
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: friendId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Amistad eliminada
 *       401:
 *         description: Token invalido o ausente
 *       404:
 *         description: Amistad no encontrada
 */
router.delete("/:friendId", requireAuth, friendsController.removeFriend);

export default router;
