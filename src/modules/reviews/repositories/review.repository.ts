export interface ReviewAuthor {
  id: string;
  name: string;
}

export interface Review {
  id: string;
  rating: number;
  text: string | null;
  feeling: string | null;
  visibility: "PUBLIC" | "FRIENDS_ONLY" | "PRIVATE";
  userId: string;
  bookId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewWithAuthor extends Review {
  author: ReviewAuthor;
  isOwn: boolean;
}

export interface BookReviewsSummary {
  reviews: ReviewWithAuthor[];
  averageRating: number | null;
  totalReviews: number;
}

export interface ReviewBook {
  id: string;
  title: string;
  author: string;
  genre: string;
  year: number;
}

export interface ReviewWithBook extends Review {
  book: ReviewBook;
}

export interface IReviewRepository {
  upsert(
    userId: string,
    bookId: string,
    data: { rating: number; text?: string; feeling?: string; visibility: string }
  ): Promise<Review>;
  findByBook(bookId: string, viewerUserId?: string): Promise<BookReviewsSummary>;
  findOwnByBook(userId: string, bookId: string): Promise<Review | null>;
  findByUser(userId: string): Promise<ReviewWithBook[]>;
  delete(userId: string, bookId: string): Promise<void>;
}
