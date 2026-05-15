export interface FriendSummary {
  id: string;
  name: string;
  createdAt: Date;
  currentlyReading?: { title: string; author: string };
}

export interface InviteInfo {
  senderName: string;
  expiresAt: Date;
  isExpired: boolean;
  isUsed: boolean;
}

export interface GeneratedInvite {
  token: string;
  expiresAt: Date;
}

export interface IFriendsRepository {
  generateInvite(senderId: string): Promise<GeneratedInvite>;
  countActiveInvites(senderId: string): Promise<number>;
  findInviteByToken(token: string): Promise<
    | {
        id: string;
        token: string;
        senderId: string;
        senderName: string;
        expiresAt: Date;
        usedAt: Date | null;
      }
    | undefined
  >;
  markInviteUsed(inviteId: string): Promise<void>;
  createFriendship(userId: string, friendId: string): Promise<void>;
  areFriends(userId: string, friendId: string): Promise<boolean>;
  findFriends(userId: string): Promise<FriendSummary[]>;
  removeFriendship(userId: string, friendId: string): Promise<void>;
}
