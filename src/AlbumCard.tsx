import { AlbumHeader } from "./AlbumHeader";
import type { Album } from "./types";

export function AlbumCard({ a, children }: { a: Album; children?: React.ReactNode; }) {
  return (
    <div>
      <AlbumHeader a={a} />
      <div style={{ display: "flex", gap: 8 }}>{children}</div>
    </div>
  );
}
