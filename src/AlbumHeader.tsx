import type { Album } from "./types";

export function AlbumHeader({ a }: { a: Album; }) {
  return (
    <>
      <img src={a.cover} alt={`${a.title} cover`} width={300} height={300} style={{ width: "100%", borderRadius: 8 }} />
      <div>
        <div style={{ fontWeight: 700 }}>{a.title}</div>
        <div style={{ fontSize: 14, opacity: 0.8 }}>
          {a.artist} {a.year ? `· ${a.year}` : ""}
        </div>
      </div>
    </>
  );
}
