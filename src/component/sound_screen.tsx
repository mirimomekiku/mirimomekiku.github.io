import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { playlistNotes, spotifyPlaylists } from "../types/sound";

type Platform = "spotify" | "soundcloud";
interface Playlist { platform: Platform; id: string; title: string; note: string }

const soundcloud = [
  { id: "1852158159", title: ". untitled ." },
  { id: "1653426820", title: "[ 1 ]" },
  { id: "1447603840", title: "- self" },
  { id: "1440835774", title: "MAY 18." },
];
const ALL: Playlist[] = [
  ...spotifyPlaylists.map((p) => ({ platform: "spotify" as const, id: p.id, title: p.title, note: "Spotify playlist" })),
  ...soundcloud.map((p) => ({ platform: "soundcloud" as const, id: p.id, title: p.title, note: playlistNotes[p.id] ?? "SoundCloud playlist, made by me" })),
];
const NAMES: Record<Platform, string> = { spotify: "Spotify", soundcloud: "SoundCloud" };

function Player({ pl }: { pl: Playlist }) {
  return pl.platform === "spotify" ? (
    <iframe
      key={pl.id}
      title={`Spotify playlist: ${pl.title}`}
      width="100%"
      height="420"
      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
      src={`https://open.spotify.com/embed/playlist/${pl.id}?utm_source=generator&theme=0`}
    />
  ) : (
    <iframe
      key={pl.id}
      title={`SoundCloud playlist: ${pl.title}`}
      width="100%"
      height="420"
      allow="autoplay"
      src={`https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/${pl.id}&color=%2352b788&auto_play=false&hide_related=true&show_comments=false`}
    />
  );
}

export function SoundScreen() {
  const [filter, setFilter] = useState<"all" | Platform>("all");
  const [current, setCurrent] = useState(0);
  const list = ALL.map((p, i) => ({ p, i })).filter(({ p }) => filter === "all" || p.platform === filter);
  const pl = ALL[current];
  const pos = list.findIndex(({ i }) => i === current);
  const step = (d: number) => {
    if (!list.length) return;
    setCurrent(list[(Math.max(pos, 0) + d + list.length) % list.length].i);
  };
  const pick = (f: "all" | Platform) => {
    setFilter(f);
    const first = ALL.findIndex((p) => f === "all" || p.platform === f);
    if (f !== "all" && ALL[current].platform !== f && first >= 0) setCurrent(first);
  };

  return (
    <div className="sound">
      <div className="sound-stage blob">
        <header className="stage-head">
          <div>
            <p className="stage-kicker"><span className={`plat ${pl.platform}`}>{NAMES[pl.platform]}</span> · {String(current + 1).padStart(2, "0")} / {ALL.length}</p>
            <h3>{pl.title}</h3>
            <p className="stage-note">{pl.note}</p>
          </div>
          <div className="stage-ctrl">
            <button aria-label="Previous playlist" onClick={() => step(-1)}><ArrowLeft size={18} /></button>
            <button aria-label="Next playlist" onClick={() => step(1)}><ArrowRight size={18} /></button>
            {pl.platform === "spotify" && (
              <a href={`https://open.spotify.com/playlist/${pl.id}`} target="_blank" rel="noreferrer" aria-label="Open in Spotify"><ArrowUpRight size={18} /></a>
            )}
          </div>
        </header>
        <div className="stage-embed"><Player pl={pl} /></div>
      </div>

      <aside className="sound-list" aria-label="Playlists">
        <div className="filters-row" role="group" aria-label="Filter by platform">
          {(["all", "spotify", "soundcloud"] as const).map((f) => (
            <button key={f} aria-pressed={filter === f} onClick={() => pick(f)}>
              {f === "all" ? "All" : NAMES[f]}
            </button>
          ))}
        </div>
        <ol>
          {list.map(({ p, i }) => (
            <li key={p.platform + p.id}>
              <button className={`track blob${i === current ? " on" : ""}`} aria-current={i === current || undefined} onClick={() => setCurrent(i)}>
                <span className="track-n">{String(i + 1).padStart(2, "0")}</span>
                <span className="track-t">
                  <strong>{p.title}</strong>
                  <small>{NAMES[p.platform]}</small>
                </span>
                <span className="track-eq" aria-hidden="true"><i /><i /><i /></span>
              </button>
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
