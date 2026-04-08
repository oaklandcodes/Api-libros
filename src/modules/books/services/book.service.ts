import { createBookSchema, CreateBookDTO, Book, updateBookSchema, UpdateBookDTO } from "../../../models/book.model";
import { BookFilters, IBookRepository } from "../repositories/book.repository";

export class BookService {
  constructor(private readonly repository: IBookRepository) {}

  async getAllBooks(filters: BookFilters={}): Promise<Book[]> {
    return this.repository.findAll(filters);
  }

  async getBookById(id: string): Promise<Book> {
    return this.repository.findById(id);
  }

  async createBook(data: unknown): Promise<Book> {
    const validData: CreateBookDTO = createBookSchema.parse(data);
    return this.repository.create(validData);
  }

  async updateBook(id: string, data: unknown): Promise<Book> {
    const validData: UpdateBookDTO = updateBookSchema.parse(data);
    return this.repository.update(id, validData);
  }

  async deleteBook(id: string): Promise<void> {
    return this.repository.delete(id);
  }
}