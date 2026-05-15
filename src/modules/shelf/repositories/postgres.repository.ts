import { prisma } from "../../../lib/prisma";
import { NotFoundError } from "../../../errors/not-found.error";
import {
  IShelfRepository,
  ShelfItem,
  ShelfListItem
} from "./shelf.repository";
import { ReadingStatusDTO } from "../validators/shelf.schema";

export class PostgresShelfRepository implements IShelfRepository {
  constructor(private readonly db = prisma) {}

  async addBook(userId: string, bookId: string, status: ReadingStatusDTO = "TO_READ"): Promise<ShelfItem> {
    const shelfItem = await this.db.userBook.upsert({
      where:  { userId_bookId: { userId, bookId } },
      create: { userId, bookId, status },
      update: { status },
    });

    return {
      userId: shelfItem.userId,
      bookId: shelfItem.bookId,
      status: shelfItem.status as ReadingStatusDTO,
      createdAt: shelfItem.createdAt,
      updatedAt: shelfItem.updatedAt
    };
  }

  async updateStatus(
    userId: string,
    bookId: string,
    status: ReadingStatusDTO,
  ): Promise<ShelfItem> {
    const shelfItem = await this.db.userBook.update({
      where: {
        userId_bookId: {
          userId,
          bookId
        }
      },
      data: {
        status
      }
    }).catch(() => {
      throw new NotFoundError("El libro no esta en la estanteria del usuario");
    });

    return {
      userId: shelfItem.userId,
      bookId: shelfItem.bookId,
      status: shelfItem.status as ReadingStatusDTO,
      createdAt: shelfItem.createdAt,
      updatedAt: shelfItem.updatedAt
    };
  }

  async deleteBook(userId: string, bookId: string): Promise<void> {
    await this.db.userBook.delete({
      where: {
        userId_bookId: {
          userId,
          bookId
        }
      }
    }).catch(() => {
      throw new NotFoundError("El libro no esta en la estanteria del usuario");
    });
  }

  async findAllByUser(userId: string): Promise<ShelfListItem[]> {
    const shelfItems = await this.db.userBook.findMany({
      where: { userId },
      include: {
        book: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return shelfItems.map((item: (typeof shelfItems)[number]) => ({
      bookId: item.bookId,
      status: item.status as ReadingStatusDTO,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      book: {
        id: item.book.id,
        title: item.book.title,
        author: item.book.author,
        publisher: item.book.publisher,
        year: item.book.year,
        genre: item.book.genre
      }
    }));
  }
}