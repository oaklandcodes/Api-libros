import { env } from "../../../config/env";

export type ExternalBookItem = {
  googleId: string;
  title: string;
  authors: string[];
  publisher: string;
  publishedDate: string;
  categories: string[];
  thumbnail: string;
  description?: string;
  pageCount?: number;
};

type GoogleBookVolume = {
  id?: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    pageCount?: number;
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
      q:          `subject:"${query}"`,
      printType:  "books",
      maxResults: "40",
      orderBy:    "relevance",
    });

    const data = await this.fetchGoogleBooks(baseParams);

    return (data.items ?? [])
      .filter((item) => {
        const v = item.volumeInfo;
        if (!item.id || !v?.title)  return false;
        if (!v.authors?.length)     return false;  // no author → likely official doc
        if (!v.description?.trim()) return false;  // no description → obscure/gov record
        const hasCover = Boolean(v.imageLinks?.thumbnail ?? v.imageLinks?.smallThumbnail);
        if (!hasCover)              return false;  // no cover → poor-quality record
        if (v.pageCount != null && v.pageCount < 50) return false;  // exclude short docs / catalogs
        if ((v.description?.length ?? 0) < 120)    return false;  // exclude catalog abstracts
        return true;
      })
      .slice(0, 20)
      .map((item) => {
        const volume     = item.volumeInfo ?? {};
        const imageLinks = volume.imageLinks ?? {};
        return {
          googleId:      item.id as string,
          title:         volume.title as string,
          authors:       volume.authors ?? [],
          publisher:     volume.publisher ?? "",
          publishedDate: volume.publishedDate ?? "",
          categories:    volume.categories ?? [],
          thumbnail:     imageLinks.thumbnail ?? imageLinks.smallThumbnail ?? "",
          description:   volume.description,
          pageCount:     volume.pageCount,
        };
      });
  }

  private async fetchGoogleBooks(baseParams: URLSearchParams): Promise<GoogleBooksResponse> {
    const paramsWithKey = new URLSearchParams(baseParams.toString());
    if (env.GOOGLE_BOOKS_API_KEY) {
      paramsWithKey.set("key", env.GOOGLE_BOOKS_API_KEY);
    }

    let response = await fetch(`https://www.googleapis.com/books/v1/volumes?${paramsWithKey.toString()}`);

    // If the API key is restricted/invalid, retry without it.
    if (!response.ok && env.GOOGLE_BOOKS_API_KEY) {
      response = await fetch(`https://www.googleapis.com/books/v1/volumes?${baseParams.toString()}`);
    }

    // Rate-limited or unavailable — return empty rather than crashing.
    if (!response.ok) {
      console.warn(`Google Books API returned ${response.status} for query: ${baseParams.get("q")}`);
      return { items: [] };
    }

    return (await response.json()) as GoogleBooksResponse;
  }
}
