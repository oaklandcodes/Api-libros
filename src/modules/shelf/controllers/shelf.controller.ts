import { NextFunction, Request, Response } from "express";

import { UnauthorizedError } from "../../../errors/unauthorized.error";
import { ShelfService } from "../services/shelf.service";

export class ShelfController {
  constructor(private readonly shelfService: ShelfService) {}

  addBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getAuthenticatedUserId(req);
      const shelfItem = await this.shelfService.addBook(userId, req.body);
      res.status(201).json(shelfItem);
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { bookId } = req.params;
    const safeBookId = Array.isArray(bookId) ? bookId[0] : bookId;

    try {
      const userId = this.getAuthenticatedUserId(req);
      const updatedShelfItem = await this.shelfService.updateStatus(userId, safeBookId, req.body);
      res.status(200).json(updatedShelfItem);
    } catch (error) {
      next(error);
    }
  };

  getShelf = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getAuthenticatedUserId(req);
      const shelf = await this.shelfService.getShelf(userId);
      res.status(200).json(shelf);
    } catch (error) {
      next(error);
    }
  };

  deleteBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { bookId } = req.params;
    const safeBookId = Array.isArray(bookId) ? bookId[0] : bookId;

    try {
      const userId = this.getAuthenticatedUserId(req);
      await this.shelfService.removeBook(userId, safeBookId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  private getAuthenticatedUserId(req: Request): string {
    if (!req.user || typeof req.user === "string" || typeof req.user.sub !== "string") {
      throw new UnauthorizedError("Token invalido");
    }

    return req.user.sub;
  }
}
