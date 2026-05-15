import { NextFunction, Request, Response } from "express";

import { BookService } from "../services/book.service";
import { BookFilters } from "../repositories/book.repository";

export class BookController {
  // El controlador solo habla con el servicio.
  // No accede directo al repositorio ni a la base de datos.
  constructor(private readonly bookService: BookService) {}

  getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const search    = typeof req.query.search    === "string" ? req.query.search    : undefined;
      const genre     = typeof req.query.genre     === "string" ? req.query.genre     : undefined;
      const excludeId = typeof req.query.excludeId === "string" ? req.query.excludeId : undefined;
      const limit     = typeof req.query.limit     === "string" ? parseInt(req.query.limit, 10) || undefined : undefined;
      const filters: BookFilters = { search, genre, excludeId, limit };
      const books = await this.bookService.getAllBooks(filters);
      res.json(books);
    } catch (error) {
      next(error);
    }
  };

  getBookById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;
    const bookId = Array.isArray(id) ? id[0] : id;
    try {
      const bookById = await this.bookService.getBookById(bookId);
      res.json(bookById);
    } catch (error) {
      next(error);
    }
  };

  createBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const newBook = await this.bookService.createBook(req.body);
      res.status(201).json(newBook);
    } catch (error) {
      next(error);
    }
  };

  importBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const importedBook = await this.bookService.importBookFromExternal(req.body);
      res.status(201).json(importedBook);
    } catch (error) {
      next(error);
    }
  };

  updateBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;
    const bookId = Array.isArray(id) ? id[0] : id;

    try {
      const updatedBook = await this.bookService.updateBook(bookId, req.body);
      res.status(200).json(updatedBook);
    } catch (error) {
      next(error);
    }
  };

  deleteBook = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { id } = req.params;
    const bookId = Array.isArray(id) ? id[0] : id;

    try {
      await this.bookService.deleteBook(bookId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
