import { randomUUID } from "crypto";

import { Book, CreateBookDTO, UpdateBookDTO } from "../../../models/book.model";
import { BookFilters, IBookRepository } from "./book.repository";
import { NotFoundError } from "../../../errors/not-found.error";

export class MemoryBookRepository implements IBookRepository {
	private readonly books: Book[] = [];

	async findAll(filters?: BookFilters): Promise<Book[]> {
		const search = filters?.search?.trim().toLowerCase();

		if (!search) {
			return this.books;
		}

		return this.books.filter((book) => {
			return (
				book.title.toLowerCase().includes(search) ||
				book.author.toLowerCase().includes(search)
			);
		});
	}

	async findById(id: string): Promise<Book> {
		const book = this.books.find((item) => item.id === id);
		if (!book) {
			throw new NotFoundError(`Libro con id ${id} no encontrado`);
		}

		return book;
	}

	async findByTitleAuthorYear(title: string, author: string, year: number): Promise<Book | null> {
		const normalizedTitle = title.trim().toLowerCase();
		const normalizedAuthor = author.trim().toLowerCase();

		const book = this.books.find((item) => {
			return (
				item.title.trim().toLowerCase() === normalizedTitle &&
				item.author.trim().toLowerCase() === normalizedAuthor &&
				item.year === year
			);
		});

		return book ?? null;
	}

	async create(data: CreateBookDTO): Promise<Book> {
		const newBook: Book = {
			id: randomUUID(),
			createdAt: new Date(),
			...data
		};

		this.books.push(newBook);
		return newBook;
	}

	async update(id: string, data: UpdateBookDTO): Promise<Book> {
		const index = this.books.findIndex((item) => item.id === id);
		if (index === -1) {
			throw new NotFoundError(`Libro con id ${id} no encontrado`);
		}

		const current = this.books[index];
		const updatedBook: Book = {
			...current,
			...data,
			id: current.id,
			createdAt: current.createdAt
		};

		this.books[index] = updatedBook;
		return updatedBook;
	}

	async delete(id: string): Promise<void> {
		const index = this.books.findIndex((item) => item.id === id);
		if (index === -1) {
			throw new NotFoundError(`Libro con id ${id} no encontrado`);
		}

		this.books.splice(index, 1);
	}
}
