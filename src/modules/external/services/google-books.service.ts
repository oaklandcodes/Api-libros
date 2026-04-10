import { env } from "../../../config/env";

export type ExternalBookItem = {
  googleId: string;
  title: string;
  authors: string[];
  publisher: string;
  publishedDate: string;
  categories: string[];
  thumbnail: string;
};

type GoogleBookVolume = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    categories?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
};

type GoogleBooksResponse = {
  items?: GoogleBookVolume[];
};

export class GoogleBooksService {
  async searchBooks(query: string): Promise<ExternalBookItem[]> {
    const baseParams = new URLSearchParams({
      q: query,
      maxResults: "10"
    });

    const data = await this.fetchGoogleBooks(baseParams);

    return (data.items ?? [])
      .filter((item) => Boolean(item.id) && Boolean(item.volumeInfo?.title))
      .map((item) => {
        const volume = item.volumeInfo ?? {};
        const imageLinks = volume.imageLinks ?? {};

        return {
          googleId: item.id as string,
          title: volume.title as string,
          authors: volume.authors ?? [],
          publisher: volume.publisher ?? "",
          publishedDate: volume.publishedDate ?? "",
          categories: volume.categories ?? [],
          thumbnail: imageLinks.thumbnail ?? imageLinks.smallThumbnail ?? ""
        };
      });
  }

  private async fetchGoogleBooks(baseParams: URLSearchParams): Promise<GoogleBooksResponse> {
    const paramsWithKey = new URLSearchParams(baseParams.toString());
    if (env.GOOGLE_BOOKS_API_KEY) {
      paramsWithKey.set("key", env.GOOGLE_BOOKS_API_KEY);
    }

    let response = await fetch(`https://www.googleapis.com/books/v1/volumes?${paramsWithKey.toString()}`);

    // Some keys are restricted/invalid; fallback keeps search working in local dev.
    if (!response.ok && env.GOOGLE_BOOKS_API_KEY) {
      response = await fetch(`https://www.googleapis.com/books/v1/volumes?${baseParams.toString()}`);
    }

    if (!response.ok) {
      throw new Error("No se pudo consultar Google Books");
    }

    return (await response.json()) as GoogleBooksResponse;
  }
}
