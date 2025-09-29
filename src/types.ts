
export type Album = {
  id: string; // "{collectionId}"
  title: string; // collectionName
  artist: string; // artistName
  cover?: string; // artworkUrl100
  year?: string; // releaseDate -> YYYY
  source: "itunes" | "spotify";
  note?: string;
};
