import { ConflictError } from "../../../errors/conflict.error";
import { NotFoundError } from "../../../errors/not-found.error";
import { UnauthorizedError } from "../../../errors/unauthorized.error";
import {
  FriendSummary,
  GeneratedInvite,
  IFriendsRepository,
  InviteInfo,
} from "../repositories/friends.repository";
import { MAX_ACTIVE_INVITES } from "../repositories/postgres.friends.repository";

export class FriendsService {
  constructor(private readonly repository: IFriendsRepository) {}

  async generateInvite(senderId: string): Promise<GeneratedInvite> {
    const activeCount = await this.repository.countActiveInvites(senderId);
    if (activeCount >= MAX_ACTIVE_INVITES) {
      throw new ConflictError(
        `Limite de ${MAX_ACTIVE_INVITES} invitaciones activas alcanzado`
      );
    }
    return this.repository.generateInvite(senderId);
  }

  async getInviteInfo(token: string): Promise<InviteInfo> {
    const invite = await this.repository.findInviteByToken(token);
    if (!invite) throw new NotFoundError("Invitacion no encontrada");

    const now = new Date();
    return {
      senderName: invite.senderName,
      expiresAt: invite.expiresAt,
      isExpired: invite.expiresAt < now,
      isUsed: invite.usedAt !== null,
    };
  }

  async acceptInvite(token: string, receiverId: string): Promise<void> {
    const invite = await this.repository.findInviteByToken(token);
    if (!invite) throw new NotFoundError("Invitacion no encontrada");

    const now = new Date();
    if (invite.expiresAt < now) throw new ConflictError("La invitacion ha expirado");
    if (invite.usedAt !== null) throw new ConflictError("La invitacion ya fue utilizada");
    if (invite.senderId === receiverId) {
      throw new ConflictError("No puedes aceptar tu propia invitacion");
    }

    const alreadyFriends = await this.repository.areFriends(receiverId, invite.senderId);
    if (alreadyFriends) throw new ConflictError("Ya son amigos");

    await this.repository.createFriendship(invite.senderId, receiverId);
    await this.repository.markInviteUsed(invite.id);
  }

  async getFriends(userId: string): Promise<FriendSummary[]> {
    return this.repository.findFriends(userId);
  }

  async removeFriend(userId: string, friendId: string): Promise<void> {
    if (userId === friendId) throw new UnauthorizedError("Operacion no valida");
    return this.repository.removeFriendship(userId, friendId);
  }
}
