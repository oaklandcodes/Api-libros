import { prisma } from "../../../lib/prisma";

type CreateUserInput = {
  name: string;
  email: string;
  password: string;
};

export class AuthRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email }
    });
  }

  async createUser(data: CreateUserInput) {
    return prisma.user.create({
      data
    });
  }
}
