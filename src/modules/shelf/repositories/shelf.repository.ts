import { ReadingStatusDTO } from "../validators/shelf.schema";

export type ShelfItem = {
  bookId: string;
  userId: string;
  status: ReadingStatusDTO;
  createdAt: Date;
  updatedAt: Date;
};

export type ShelfListItem = {
  bookId: string;
  status: ReadingStatusDTO;
  createdAt: Date;
  updatedAt: Date;
  book: {
    id: string;
    title: string;
    author: string;
    publisher: string;
    year: number;
    genre: string;
  };
};

export interface IShelfRepository {
  addBook(userId: string, bookId: string, status?: ReadingStatusDTO): Promise<ShelfItem>;
  updateStatus(
    userId: string,
    bookId: string,
    status: ReadingStatusDTO,
  ): Promise<ShelfItem>;
  deleteBook(userId: string, bookId: string): Promise<void>;
  findAllByUser(userId: string): Promise<ShelfListItem[]>;
}

