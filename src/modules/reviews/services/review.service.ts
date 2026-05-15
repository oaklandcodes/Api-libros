import { NotFoundError } from "../../../errors/not-found.error";
import { UnauthorizedError } from "../../../errors/unauthorized.error";
import { BookReviewsSummary, IReviewRepository, Review, ReviewWithBook } from "../repositories/review.repository";
import { upsertReviewSchema, UpsertReviewDTO } from "../validators/review.schema";

export class ReviewService {
  constructor(private readonly repository: IReviewRepository) {}

  async upsertReview(userId: string, bookId: string, body: unknown): Promise<Review> {
    const data = upsertReviewSchema.parse(body) as UpsertReviewDTO;
    return this.repository.upsert(userId, bookId, data);
  }

  async getBookReviews(bookId: string, viewerUserId?: string): Promise<BookReviewsSummary> {
    return this.repository.findByBook(bookId, viewerUserId);
  }

  async getMyReviews(userId: string): Promise<ReviewWithBook[]> {
    return this.repository.findByUser(userId);
  }

  async deleteReview(userId: string, bookId: string): Promise<void> {
    const existing = await this.repository.findOwnByBook(userId, bookId);
    if (!existing) throw new NotFoundError("Review no encontrada");
    if (existing.userId !== userId) throw new UnauthorizedError("No autorizado");
    return this.repository.delete(userId, bookId);
  }
}
