import { Book, CreateBookDTO, UpdateBookDTO } from "../../../models/book.model";

export type BookFilters = {
  search?: string;
};

export interface IBookRepository {
  findAll(filters?: BookFilters): Promise<Book[]>;
  findById(id: string): Promise<Book>;
  create(data: CreateBookDTO): Promise<Book>;
  update(id: string, data: UpdateBookDTO): Promise<Book>;
  delete(id: string): Promise<void>;
}
