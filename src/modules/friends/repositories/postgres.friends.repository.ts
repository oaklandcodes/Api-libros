import { NotFoundError } from "../../../errors/not-found.error";
import { prisma } from "../../../lib/prisma";
import {
  FriendSummary,
  GeneratedInvite,
  IFriendsRepository,
} from "./friends.repository";

const INVITE_TTL_DAYS = 7;
export const MAX_ACTIVE_INVITES = 10;

export class PostgresFriendsRepository implements IFriendsRepository {
  async generateInvite(senderId: string): Promise<GeneratedInvite> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITE_TTL_DAYS);

    const invite = await prisma.friendInvite.create({
      data: { senderId, expiresAt },
    });

    return { token: invite.token, expiresAt: invite.expiresAt };
  }

  async countActiveInvites(senderId: string): Promise<number> {
    return prisma.friendInvite.count({
      where: {
        senderId,
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
    });
  }

  async findInviteByToken(token: string): Promise<
    | {
        id: string;
        token: string;
        senderId: string;
        senderName: string;
        expiresAt: Date;
        usedAt: Date | null;
      }
    | undefined
  > {
    const invite = await prisma.friendInvite.findUnique({
      where: { token },
      include: { sender: { select: { id: true, name: true } } },
    });

    if (!invite) return undefined;

    return {
      id: invite.id,
      token: invite.token,
      senderId: invite.senderId,
      senderName: invite.sender.name,
      expiresAt: invite.expiresAt,
      usedAt: invite.usedAt,
    };
  }

  async markInviteUsed(inviteId: string): Promise<void> {
    await prisma.friendInvite.update({
      where: { id: inviteId },
      data: { usedAt: new Date() },
    });
  }

  async createFriendship(userId: string, friendId: string): Promise<void> {
    await prisma.$transaction([
      prisma.friendship.upsert({
        where: { userId_friendId: { userId, friendId } },
        create: { userId, friendId },
        update: {},
      }),
      prisma.friendship.upsert({
        where: { userId_friendId: { userId: friendId, friendId: userId } },
        create: { userId: friendId, friendId: userId },
        update: {},
      }),
    ]);
  }

  async areFriends(userId: string, friendId: string): Promise<boolean> {
    const record = await prisma.friendship.findUnique({
      where: { userId_friendId: { userId, friendId } },
    });
    return record !== null;
  }

  async findFriends(userId: string): Promise<FriendSummary[]> {
    const friendships = await prisma.friendship.findMany({
      where: { userId },
      include: {
        friend: {
          select: {
            id: true,
            name: true,
            createdAt: true,
            userBooks: {
              where: { status: 'READING' },
              select: { book: { select: { title: true, author: true } } },
              take: 1,
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return friendships.map((f: { friend: { id: string; name: string; userBooks: { book: { title: string; author: string } }[] }; createdAt: Date }) => ({
      id: f.friend.id,
      name: f.friend.name,
      createdAt: f.createdAt,
      currentlyReading: f.friend.userBooks[0]?.book ?? undefined,
    }));
  }

  async removeFriendship(userId: string, friendId: string): Promise<void> {
    const exists = await this.areFriends(userId, friendId);
    if (!exists) throw new NotFoundError("Amistad no encontrada");

    await prisma.$transaction([
      prisma.friendship.delete({
        where: { userId_friendId: { userId, friendId } },
      }),
      prisma.friendship.delete({
        where: { userId_friendId: { userId: friendId, friendId: userId } },
      }),
    ]);
  }
}
