import AuthController from "../controllers/auth.controller";
import { AuthService } from "../services/auth.service";
import { Router } from "express";
import { AuthRepository } from "../repositories/auth.repository";

const authRepository = new AuthRepository();
const authService = new AuthService(authRepository);
const authController = new AuthController(authService);
const router = Router();

router.post("/register", authController.register);
router.post("/login", authController.login);

export default router;
