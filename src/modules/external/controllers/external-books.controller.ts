import { NextFunction, Request, Response } from "express";

import { GoogleBooksService } from "../services/google-books.service";
import { externalBooksQuerySchema } from "../validators/external-books.schema";

export class ExternalBooksController {
  constructor(private readonly googleBooksService: GoogleBooksService) {}

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = externalBooksQuerySchema.parse({
        query: req.query.query
      });

      const books = await this.googleBooksService.searchBooks(parsed.query);
      res.status(200).json(books);
    } catch (error) {
      next(error);
    }
  };
}
