import { Feeling } from "@prisma/client";
import { NotFoundError } from "../../../errors/not-found.error";
import { prisma } from "../../../lib/prisma";
import {
  BookReviewsSummary,
  IReviewRepository,
  Review,
  ReviewWithAuthor,
  ReviewWithBook,
} from "./review.repository";

type VisibilityString = "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";

export class PostgresReviewRepository implements IReviewRepository {
  async upsert(
    userId: string,
    bookId: string,
    data: { rating: number; text?: string; feeling?: string; visibility: string }
  ): Promise<Review> {
    const review = await prisma.review.upsert({
      where: { userId_bookId: { userId, bookId } },
      create: {
        userId,
        bookId,
        rating: data.rating,
        text: data.text ?? null,
        feeling: (data.feeling as Feeling | undefined) ?? null,
        visibility: data.visibility as VisibilityString,
      },
      update: {
        rating: data.rating,
        text: data.text ?? null,
        feeling: (data.feeling as Feeling | undefined) ?? null,
        visibility: data.visibility as VisibilityString,
      },
    });

    return this.mapReview(review);
  }

  async findByBook(bookId: string, viewerUserId?: string): Promise<BookReviewsSummary> {
    let friendIds: string[] = [];
    if (viewerUserId) {
      const friendships = await prisma.friendship.findMany({
        where: { userId: viewerUserId },
        select: { friendId: true },
      });
      friendIds = friendships.map((f: { friendId: string }) => f.friendId);
    }

    const visibilityFilter: object[] = [{ visibility: "PUBLIC" as VisibilityString }];

    if (friendIds.length > 0) {
      visibilityFilter.push({
        visibility: "FRIENDS_ONLY" as VisibilityString,
        userId: { in: friendIds },
      });
    }

    if (viewerUserId) {
      visibilityFilter.push({
        visibility: "PRIVATE" as VisibilityString,
        userId: viewerUserId,
      });
    }

    const rows = await prisma.review.findMany({
      where: { bookId, OR: visibilityFilter },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });

    const reviews: ReviewWithAuthor[] = rows.map(
      (r: {
        id: string;
        rating: number;
        text: string | null;
        feeling?: string | null;
        visibility: string;
        userId: string;
        bookId: string;
        createdAt: Date;
        updatedAt: Date;
        user: { id: string; name: string };
      }) => ({
        ...this.mapReview(r as Parameters<typeof this.mapReview>[0]),
        author: { id: r.user.id, name: r.user.name },
        isOwn: viewerUserId ? r.userId === viewerUserId : false,
      })
    );

    const publicRows = rows.filter(
      (r: { visibility: string }) => r.visibility === "PUBLIC"
    );
    const publicRatings = publicRows.map((r: { rating: number }) => r.rating);
    const averageRating =
      publicRatings.length > 0
        ? Math.round(
            (publicRatings.reduce((a: number, b: number) => a + b, 0) / publicRatings.length) * 10
          ) / 10
        : null;

    return { reviews, averageRating, totalReviews: publicRows.length };
  }

  async findOwnByBook(userId: string, bookId: string): Promise<Review | null> {
    const review = await prisma.review.findUnique({
      where: { userId_bookId: { userId, bookId } },
    });
    return review ? this.mapReview(review) : null;
  }

  async findByUser(userId: string): Promise<ReviewWithBook[]> {
    const reviews = await prisma.review.findMany({
      where: { userId },
      include: { book: { select: { id: true, title: true, author: true, genre: true, year: true } } },
      orderBy: { createdAt: "desc" },
    });
    return reviews.map((r: Parameters<typeof this.mapReview>[0] & { feeling?: string | null; book: { id: string; title: string; author: string; genre: string; year: number } }) => ({
      ...this.mapReview(r),
      book: { id: r.book.id, title: r.book.title, author: r.book.author, genre: r.book.genre, year: r.book.year },
    }));
  }

  async delete(userId: string, bookId: string): Promise<void> {
    try {
      await prisma.review.delete({
        where: { userId_bookId: { userId, bookId } },
      });
    } catch {
      throw new NotFoundError("Review no encontrada");
    }
  }

  private mapReview(r: {
    id: string;
    rating: number;
    text: string | null;
    feeling?: string | null;
    visibility: string;
    userId: string;
    bookId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Review {
    return {
      id: r.id,
      rating: r.rating,
      text: r.text,
      feeling: r.feeling ?? null,
      visibility: r.visibility as VisibilityString,
      userId: r.userId,
      bookId: r.bookId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    };
  }
}
