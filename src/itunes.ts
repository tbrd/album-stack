// src/itunes.ts
export type ItunesAlbum = {
  wrapperType: "collection";
  collectionType?: "Album";
  artistId: number;
  collectionId: number;
  artistName: string;
  collectionName: string;
  collectionCensoredName?: string;
  artistViewUrl?: string;
  collectionViewUrl?: string;
  artworkUrl60?: string;
  artworkUrl100?: string;
  collectionPrice?: number;
  collectionExplicitness?: "notExplicit" | "explicit" | "cleaned";
  trackCount?: number;
  country?: string;
  currency?: string;
  releaseDate?: string; // ISO
  primaryGenreName?: string;
};

export type ItunesSearchResponse<T> = {
  resultCount: number;
  results: T[];
};

export async function searchAlbums(q: string): Promise<ItunesAlbum[]> {
  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", q);
  url.searchParams.set("entity", "album");
  url.searchParams.set("limit", "25");

  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes ${res.status}`);
  const data = (await res.json()) as ItunesSearchResponse<ItunesAlbum>;
  // Optional: filter to wrapperType collection only
  return (data.results ?? []).filter(r => r.wrapperType === "collection");
}
