import { Book, CreateBookDTO, UpdateBookDTO } from "../../../models/book.model";

export type BookFilters = {
  search?: string;
  genre?: string;
  excludeId?: string;
  limit?: number;
};

export interface IBookRepository {
  findAll(filters?: BookFilters): Promise<Book[]>;
  findById(id: string): Promise<Book>;
  findByTitleAuthorYear(title: string, author: string, year: number): Promise<Book | null>;
  create(data: CreateBookDTO): Promise<Book>;
  update(id: string, data: UpdateBookDTO): Promise<Book>;
  delete(id: string): Promise<void>;
}
