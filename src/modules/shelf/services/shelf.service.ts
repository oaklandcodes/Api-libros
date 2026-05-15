import {
  addShelfBookSchema,
  AddShelfBookDTO,
  updateShelfStatusSchema,
  UpdateShelfStatusDTO
} from "../validators/shelf.schema";
import {
  IShelfRepository,
  ShelfItem,
  ShelfListItem
} from "../repositories/shelf.repository";

export class ShelfService {
  constructor(private readonly repository: IShelfRepository) {}

  async addBook(userId: string, data: unknown): Promise<ShelfItem> {
    const validData: AddShelfBookDTO = addShelfBookSchema.parse(data);
    return this.repository.addBook(userId, validData.bookId, validData.status);
  }

  async updateStatus(userId: string, bookId: string, data: unknown): Promise<ShelfItem> {
    const validData: UpdateShelfStatusDTO = updateShelfStatusSchema.parse(data);
    return this.repository.updateStatus(userId, bookId, validData.status);
  }

  async getShelf(userId: string): Promise<ShelfListItem[]> {
    return this.repository.findAllByUser(userId);
  }

  async removeBook(userId: string, bookId: string): Promise<void> {
    return this.repository.deleteBook(userId, bookId);
  }
}
