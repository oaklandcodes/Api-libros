import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { env } from "../../../config/env";
import { ConflictError } from "../../../errors/conflict.error";
import { UnauthorizedError } from "../../../errors/unauthorized.error";
import { LoginDTO, loginSchema, RegisterDTO, registerSchema } from "../validators/auth.schema";
import { AuthRepository } from "../repositories/auth.repository";

type AuthResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: Date;
  };
  accessToken: string;
};

export class AuthService {
  constructor(private readonly authRepository: AuthRepository) {}

  async register(data: unknown): Promise<AuthResponse> {
    const validData: RegisterDTO = registerSchema.parse(data);

    const existingUser = await this.authRepository.findByEmail(validData.email);
    if (existingUser) {
      throw new ConflictError("El email ya esta registrado");
    }

    const hashedPassword = await bcrypt.hash(validData.password, 10);

    const user = await this.authRepository.createUser({
      name: validData.name,
      email: validData.email,
      password: hashedPassword
    });

    const accessToken = this.createToken(user.id, user.email);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      },
      accessToken
    };
  }

  async login(data: unknown): Promise<AuthResponse> {
    const validData: LoginDTO = loginSchema.parse(data);

    const user = await this.authRepository.findByEmail(validData.email);
    if (!user) {
      throw new UnauthorizedError("Credenciales invalidas");
    }

    const passwordMatches = await bcrypt.compare(validData.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedError("Credenciales invalidas");
    }

    const accessToken = this.createToken(user.id, user.email);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      },
      accessToken
    };
  }

  private createToken(userId: string, email: string): string {
    const signOptions: jwt.SignOptions = {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"]
    };

    return jwt.sign({ sub: userId, email }, env.JWT_SECRET, {
      ...signOptions
    });
  }
}
