import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../../errors/unauthorized.error";
import { FriendsService } from "../services/friends.service";

export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  generateInvite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const invite = await this.friendsService.generateInvite(userId);
      res.status(201).json(invite);
    } catch (error) {
      next(error);
    }
  };

  getInviteInfo = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { token } = req.params;
    const safeToken = Array.isArray(token) ? token[0] : token;
    try {
      const info = await this.friendsService.getInviteInfo(safeToken);
      res.status(200).json(info);
    } catch (error) {
      next(error);
    }
  };

  acceptInvite = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { token } = req.params;
    const safeToken = Array.isArray(token) ? token[0] : token;
    try {
      const userId = this.getUserId(req);
      await this.friendsService.acceptInvite(safeToken, userId);
      res.status(200).json({ message: "Amistad creada" });
    } catch (error) {
      next(error);
    }
  };

  getFriends = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const friends = await this.friendsService.getFriends(userId);
      res.status(200).json(friends);
    } catch (error) {
      next(error);
    }
  };

  removeFriend = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { friendId } = req.params;
    const safeFriendId = Array.isArray(friendId) ? friendId[0] : friendId;
    try {
      const userId = this.getUserId(req);
      await this.friendsService.removeFriend(userId, safeFriendId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getUserId(req: Request): string {
    if (!req.user || typeof req.user === "string" || typeof req.user.sub !== "string") {
      throw new UnauthorizedError("Token invalido");
    }
    return req.user.sub;
  }
}
