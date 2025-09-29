import { useEffect, useMemo, useRef, useState } from "react";
import { searchAlbums, type ItunesAlbum } from "./itunes";
import { AlbumHeader } from "./AlbumHeader";
import { AlbumCard } from "./AlbumCard";
import type { Album } from "./types";
import { upscaleCover } from "./upscale";

const LS_KEY = "album-stack-v1";

export default function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Album[]>([]);
  const [stack, setStack] = useState<Album[]>(() => {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? JSON.parse(raw) : [];
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(stack));
  }, [stack]);

  const search = async () => {
    if (!q.trim()) return;
    const data = await searchAlbums(q.trim());
    const mapped: Album[] = (data || []).map((x: ItunesAlbum) => ({
      id: String(x.collectionId),
      title: x.collectionName,
      artist: x.artistName,
      cover: upscaleCover(x.artworkUrl100),
      year: x.releaseDate?.slice(0, 4),
      source: "itunes",
    }));
    setResults(mapped);
  };

  const inStackIds = useMemo(() => new Set(stack.map(a => a.id)), [stack]);

  const add = (a: Album) => {
    if (inStackIds.has(a.id)) return;
    setStack(s => [...s, a]);
  };

  const removeAt = (i: number) => {
    setStack(s => s.filter((_, idx) => idx !== i));
  };

  // drag to reorder
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const onDragStart = (i: number) => setDragIndex(i);
  const onDragOver = (e: React.DragEvent, overIndex: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === overIndex) return;
    setStack(s => {
      const copy = s.slice();
      const [moved] = copy.splice(dragIndex, 1);
      copy.splice(overIndex, 0, moved);
      return copy;
    });
    setDragIndex(overIndex);
  };
  const onDragEnd = () => setDragIndex(null);

  const setNote = (i: number, note: string) => {
    setStack(s => s.map((a, idx) => (idx === i ? { ...a, note } : a)));
  };

  const exportJSON = () => {
    const blob = new Blob([JSON.stringify(stack, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "album-stack.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = async (file: File) => {
    const text = await file.text();
    const arr = JSON.parse(text);
    if (Array.isArray(arr)) setStack(arr);
  };

  return (
    <div className="container mx-auto p-4 max-w-2xl flex flex-col gap-4">
      <h1>Album Stack</h1>
      <p>Search → add to stack → reorder → jot notes → export.</p>

      <div className="flex gap-2">
        <input
        className="flex-grow border rounded px-2"
          value={q}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => e.key === "Enter" && search()}
          placeholder="Search artist or album (iTunes)"
          
        />
        <button onClick={search} >Search</button>
        <button onClick={exportJSON} >Export</button>
        <button
          onClick={() => fileInputRef.current?.click()}
          title="Import JSON"
        >
          Import
        </button>
        <input
          type="file"
          accept="application/json"
          ref={fileInputRef}
          onChange={e => {
            const f = e.target.files?.[0];
            if (f) importJSON(f);
            e.currentTarget.value = "";
          }}
          style={{ display: "none" }}
        />
      </div>

      {/* Results */}
      {results.length > 0 && (
        <>
          <h2 style={{ marginTop: 20 }}>Results</h2>
          <div className="grid grid-cols-2 gap-4">
            {results.map(a => (
              <AlbumCard key={a.id} a={a}>
                <button
                  disabled={inStackIds.has(a.id)}
                  onClick={() => add(a)}
                >
                  {inStackIds.has(a.id) ? "Added" : "Add"}
                </button>
              </AlbumCard>
            ))}
          </div>
        </>
      )}

      {/* Stack */}
      <h2>My Stack ({stack.length})</h2>
      
      <div className="grid grid-cols-2 gap-4">
        {stack.map((a, i) => (
          <div
            key={`${a.id}-${i}`}
            draggable
            onDragStart={() => onDragStart(i)}
            onDragOver={(e) => onDragOver(e, i)}
            onDragEnd={onDragEnd}
            style={{ outline: dragIndex === i ? "2px dashed #999" : "none" }}
            title="Drag to reorder"
          >
            <AlbumHeader a={a} />
            <textarea
              value={a.note || ""}
              onChange={e => setNote(i, e.target.value)}
              placeholder="Why this album? Best tracks? Context?"
            />
            <div>
              <button onClick={() => removeAt(i)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

