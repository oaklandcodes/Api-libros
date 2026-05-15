import { Book, CreateBookDTO, UpdateBookDTO } from "../../../models/book.model";
import { BookFilters, IBookRepository } from "./book.repository";
import { prisma } from "../../../lib/prisma";
import { NotFoundError } from "../../../errors/not-found.error";

export class PostgresBookRepository implements IBookRepository {
  async findAll(filters?: BookFilters): Promise<Book[]> {
    const search    = filters?.search?.trim();
    const genre     = filters?.genre?.trim();
    const excludeId = filters?.excludeId;

    const books = await prisma.book.findMany({
      where: {
        ...(search ? {
          OR: [
            { title:  { contains: search, mode: "insensitive" } },
            { author: { contains: search, mode: "insensitive" } },
          ],
        } : {}),
        ...(genre     ? { genre: { equals: genre, mode: "insensitive" } } : {}),
        ...(excludeId ? { id: { not: excludeId } }                        : {}),
      },
      orderBy: { createdAt: "desc" },
      take: filters?.limit ?? undefined,
    });

    return books.map((book) => ({
      id:          book.id,
      title:       book.title,
      author:      book.author,
      publisher:   book.publisher,
      year:        book.year,
      genre:       book.genre,
      description: book.description,
      pageCount:   book.pageCount,
      createdAt:   book.createdAt,
    }));
  }

  async findById(id: string): Promise<Book> {
    const book = await prisma.book.findUnique({ where: { id } });

    if (!book) {
      throw new NotFoundError(`Libro con id ${id} no encontrado`);
    }

    return {
      id:          book.id,
      title:       book.title,
      author:      book.author,
      publisher:   book.publisher,
      year:        book.year,
      genre:       book.genre,
      description: book.description,
      pageCount:   book.pageCount,
      createdAt:   book.createdAt,
    };
  }

  async findByTitleAuthorYear(title: string, author: string, year: number): Promise<Book | null> {
    const book = await prisma.book.findFirst({
      where: {
        title: { equals: title, mode: "insensitive" },
        author: { equals: author, mode: "insensitive" },
        year
      }
    });

    if (!book) {
      return null;
    }

    return {
      id:          book.id,
      title:       book.title,
      author:      book.author,
      publisher:   book.publisher,
      year:        book.year,
      genre:       book.genre,
      description: book.description,
      pageCount:   book.pageCount,
      createdAt:   book.createdAt,
    };
  }

  async create(data: CreateBookDTO): Promise<Book> {
    const book = await prisma.book.create({ data });

    return {
      id:          book.id,
      title:       book.title,
      author:      book.author,
      publisher:   book.publisher,
      year:        book.year,
      genre:       book.genre,
      description: book.description,
      pageCount:   book.pageCount,
      createdAt:   book.createdAt,
    };
  }

  async update(id: string, data: UpdateBookDTO): Promise<Book> {
    try {
      const book = await prisma.book.update({ where: { id }, data });

      return {
        id:          book.id,
        title:       book.title,
        author:      book.author,
        publisher:   book.publisher,
        year:        book.year,
        genre:       book.genre,
        description: book.description,
        pageCount:   book.pageCount,
        createdAt:   book.createdAt,
      };
    } catch {
      throw new NotFoundError(`Libro con id ${id} no encontrado`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await prisma.book.delete({ where: { id } });
    } catch {
      throw new NotFoundError(`Libro con id ${id} no encontrado`);
    }
  }
}