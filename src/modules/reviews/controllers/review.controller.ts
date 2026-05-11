y
import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "../../../errors/unauthorized.error";
import { ReviewService } from "../services/review.service";

export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  upsertReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { bookId } = req.params;
    const safeBookId = Array.isArray(bookId) ? bookId[0] : bookId;
    try {
      const userId = this.getUserId(req);
      const review = await this.reviewService.upsertReview(userId, safeBookId, req.body);
      res.status(200).json(review);
    } catch (error) {
      next(error);
    }
  };

  getBookReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { bookId } = req.params;
    const safeBookId = Array.isArray(bookId) ? bookId[0] : bookId;
    try {
      const viewerUserId = this.tryGetUserId(req);
      const result = await this.reviewService.getBookReviews(safeBookId, viewerUserId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getMyReviews = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const reviews = await this.reviewService.getMyReviews(userId);
      res.status(200).json(reviews);
    } catch (error) {
      next(error);
    }
  };

  deleteReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { bookId } = req.params;
    const safeBookId = Array.isArray(bookId) ? bookId[0] : bookId;
    try {
      const userId = this.getUserId(req);
      await this.reviewService.deleteReview(userId, safeBookId);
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

  private tryGetUserId(req: Request): string | undefined {
    if (!req.user || typeof req.user === "string" || typeof req.user.sub !== "string") {
      return undefined;
    }
    return req.user.sub;
  }
}
