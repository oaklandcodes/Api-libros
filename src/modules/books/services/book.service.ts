import { createBookSchema, CreateBookDTO, Book, updateBookSchema, UpdateBookDTO } from "../../../models/book.model";
import { ConflictError } from "../../../errors/conflict.error";
import { BookFilters, IBookRepository } from "../repositories/book.repository";
import { ImportBookDTO, importBookSchema } from "../validators/book-import.schema";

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

  async importBookFromExternal(data: unknown): Promise<Book> {
    const validData: ImportBookDTO = importBookSchema.parse(data);

    const author = validData.author ?? validData.authors[0] ?? "Autor desconocido";
    const publisher = this.normalizeText(validData.publisher, "Editorial desconocida");
    const genre = this.normalizeText(validData.genre ?? validData.categories[0], "General");
    const year = validData.year ?? this.parsePublishedYear(validData.publishedDate) ?? new Date().getFullYear();

    const normalizedData: CreateBookDTO = createBookSchema.parse({
      title:       validData.title,
      author,
      publisher,
      year,
      genre,
      description: validData.description ?? null,
      pageCount:   validData.pageCount ?? null,
    });

    const duplicatedBook = await this.repository.findByTitleAuthorYear(
      normalizedData.title,
      normalizedData.author,
      normalizedData.year
    );

    if (duplicatedBook) {
      return duplicatedBook;
    }

    return this.repository.create(normalizedData);
  }

  private parsePublishedYear(value?: string): number | undefined {
    if (!value) {
      return undefined;
    }

    const rawYear = Number(value.slice(0, 4));
    const currentYear = new Date().getFullYear();

    if (!Number.isInteger(rawYear) || rawYear < 1450 || rawYear > currentYear) {
      return undefined;
    }

    return rawYear;
  }

  private normalizeText(value: string | undefined, fallback: string): string {
    const normalized = value?.trim();
    if (!normalized || normalized.length < 2) {
      return fallback;
    }

    return normalized;
  }
}