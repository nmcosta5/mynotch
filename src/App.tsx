import { useEffect, useState, type FormEvent } from "react";
import {
  Activity, BatteryCharging, CalendarDays, Check, ChevronDown, Clock3,
  Headphones, Music2, Pause, Play, Search, Sparkles, Timer, Volume2,
} from "lucide-react";
import { LogicalSize, PhysicalPosition } from "@tauri-apps/api/dpi";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { desktopAvailable, getSystemSnapshot, searchLyrics, type SystemSnapshot } from "./lib/native";

type Panel = "home" | "focus" | "lyrics" | "system";
type Lyric = {
  id: number;
  name: string;
  artist: string;
  duration: number | null;
  syncedLyrics: string | null;
  plainLyrics: string | null;
};

const appWindow = desktopAvailable ? getCurrentWindow() : null;

async function setWindowExpanded(expanded: boolean) {
  if (!appWindow) return;
  await appWindow.setSize(new LogicalSize(560, expanded ? 450 : 62));
}

function App() {
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<Panel>("home");
  const [now, setNow] = useState(() => new Date());
  const [snapshot, setSnapshot] = useState<SystemSnapshot | null>(null);
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [track, setTrack] = useState("");
  const [artist, setArtist] = useState("");
  const [lyrics, setLyrics] = useState<Lyric[]>([]);
  const [selectedLyrics, setSelectedLyrics] = useState<Lyric | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSeconds(value => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (seconds === 0 && running) setRunning(false);
  }, [seconds, running]);

  useEffect(() => {
    if (!desktopAvailable || !appWindow) return;
    let cancelled = false;
    const place = async () => {
      try {
        const monitor = await appWindow.currentMonitor();
        if (!monitor || cancelled) return;
        const width = 560 * monitor.scaleFactor;
        const x = monitor.position.x + Math.round((monitor.size.width - width) / 2);
        const y = monitor.position.y;
        await appWindow.setPosition(new PhysicalPosition(x, y));
        await appWindow.setAlwaysOnTop(true);
        await appWindow.setSkipTaskbar(true);
      } catch {
        // Keep the configured top-center position if monitor placement is unavailable.
      }
    };
    void place();
    void getSystemSnapshot().then(value => !cancelled && setSnapshot(value)).catch(() => {});
    const refresh = window.setInterval(() => {
      void getSystemSnapshot().then(value => !cancelled && setSnapshot(value)).catch(() => {});
    }, 15000);
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !cancelled) {
        setExpanded(false);
        void setWindowExpanded(false);
      }
    };
    window.addEventListener("keydown", keyboard);
    return () => {
      cancelled = true;
      window.clearInterval(refresh);
      window.removeEventListener("keydown", keyboard);
    };
  }, []);

  const expandNotch = () => {
    if (expanded) return;
    setExpanded(true);
    void setWindowExpanded(true);
  };

  const collapseNotch = () => {
    if (!expanded) return;
    setExpanded(false);
    void setWindowExpanded(false);
  };

  const search = async (event: FormEvent) => {
    event.preventDefault();
    if (!track.trim()) return;
    setSearching(true);
    setError("");
    setLyrics([]);
    setSelectedLyrics(null);
    try {
      const result = await searchLyrics(track.trim(), artist.trim());
      setLyrics(result);
      if (!result.length) setError("No lyrics found. Try a different title or artist.");
    } catch {
      setError("Lyrics search is unavailable right now. Check your connection and try again.");
    } finally {
      setSearching(false);
    }
  };

  const resetTimer = (value: number) => {
    setMinutes(value);
    setSeconds(value * 60);
    setRunning(false);
  };

  const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const date = now.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });
  const timerText = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <main className={`notch-app ${expanded ? "expanded" : "collapsed"}`}>
      <section className="notch-stage">
        <section
          className={`notch-shell ${expanded ? "is-expanded" : ""}`}
          onPointerEnter={expandNotch}
          onPointerLeave={collapseNotch}
          aria-label="MyNotch"
        >
        <button className="notch-pill" onClick={() => setPanel("home")} aria-expanded={expanded} aria-label="Show MyNotch overview">
          <span className="pill-left">
            <span className="camera-lens"><i /></span>
            <span className="pill-wave"><i /><i /><i /><i /></span>
          </span>
          <span className="pill-center">
            <span className="pill-time">{time}</span>
            <span className="pill-date">{date}</span>
          </span>
          <span className="pill-right">
            <span className="status-light" />
            <ChevronDown size={15} className="expand-chevron" />
          </span>
        </button>

        {expanded && (
          <section className="notch-panel">
            <header className="panel-header">
              <div className="panel-brand"><span className="brand-glyph"><Sparkles size={13} /></span><span>MYNOTCH</span><span className="live-label">LIVE</span></div>
              <div className="panel-actions"><span className="panel-hint">MOVE AWAY TO COLLAPSE · ESC TO CLOSE</span></div>
            </header>

            <nav className="panel-tabs" aria-label="Notch features">
              <button className={panel === "home" ? "active" : ""} onClick={() => setPanel("home")}><Sparkles size={13} /> Overview</button>
              <button className={panel === "focus" ? "active" : ""} onClick={() => setPanel("focus")}><Timer size={13} /> Focus</button>
              <button className={panel === "lyrics" ? "active" : ""} onClick={() => setPanel("lyrics")}><Music2 size={13} /> Lyrics</button>
              <button className={panel === "system" ? "active" : ""} onClick={() => setPanel("system")}><Activity size={13} /> System</button>
            </nav>

            {panel === "home" && (
              <div className="home-panel">
                <div className="welcome-card">
                  <div className="welcome-copy"><span className="eyebrow">YOUR DESKTOP AT A GLANCE</span><h1>Stay in your flow.</h1><p>A little space for the things that matter.</p></div>
                  <div className="welcome-orbit"><span /><span /><Sparkles size={21} /></div>
                </div>
                <div className="home-grid">
                  <button className="mini-card media-card" onClick={() => setPanel("lyrics")}><span className="mini-icon"><Headphones size={16} /></span><strong>Music & lyrics</strong><small>Find synced lyrics</small><span className="card-arrow">↗</span></button>
                  <button className="mini-card focus-shortcut" onClick={() => setPanel("focus")}><span className="mini-icon"><Timer size={16} /></span><strong>Focus session</strong><small>{running ? "Session in progress" : "Start a quiet session"}</small><span className="card-arrow">↗</span></button>
                </div>
                <div className="status-strip"><span><span className="status-light" /> Windows connected</span><span><CalendarDays size={12} /> {date}</span></div>
              </div>
            )}

            {panel === "focus" && (
              <div className="focus-panel">
                <div className="focus-heading"><span className="eyebrow">FOCUS SESSION</span><span className={running ? "session-state active" : "session-state"}>{running ? "IN PROGRESS" : "READY"}</span></div>
                <div className="timer-display">{timerText}</div>
                <div className="timer-presets">{[15, 25, 45, 60].map(value => <button key={value} className={minutes === value ? "selected" : ""} onClick={() => resetTimer(value)}>{value}m</button>)}</div>
                <div className="timer-actions"><button className="timer-primary" onClick={() => { if (seconds === 0) setSeconds(minutes * 60); setRunning(value => !value); }}>{running ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Start focus</>}</button><button className="timer-reset" onClick={() => resetTimer(minutes)}>Reset</button></div>
              </div>
            )}

            {panel === "lyrics" && (
              <div className="lyrics-panel">
                <div className="lyrics-heading"><div><span className="eyebrow">LYRICS FINDER</span><h2>Find the words.</h2></div><Music2 size={22} /></div>
                <form className="lyrics-search" onSubmit={search}><label><span className="sr-only">Track title</span><input value={track} onChange={event => setTrack(event.target.value)} placeholder="Song title" /></label><label><span className="sr-only">Artist</span><input value={artist} onChange={event => setArtist(event.target.value)} placeholder="Artist (optional)" /></label><button type="submit" disabled={searching || !track.trim()} aria-label="Search lyrics"><Search size={15} /></button></form>
                {searching && <p className="feedback">Searching LRCLIB…</p>}
                {error && <p className="feedback error">{error}</p>}
                {selectedLyrics ? <div className="lyric-result"><button className="back-link" onClick={() => setSelectedLyrics(null)}>← Results</button><strong>{selectedLyrics.name}</strong><small>{selectedLyrics.artist}</small><pre>{selectedLyrics.syncedLyrics || selectedLyrics.plainLyrics || "Lyrics are not available for this track."}</pre></div> : <div className="lyrics-results">{lyrics.map(item => <button key={item.id} className="lyric-row" onClick={() => setSelectedLyrics(item)}><span><strong>{item.name}</strong><small>{item.artist}</small></span><span>View ↗</span></button>)}</div>}
              </div>
            )}

            {panel === "system" && (
              <div className="system-panel">
                <div className="system-heading"><div><span className="eyebrow">DEVICE STATUS</span><h2>Your system, at a glance.</h2></div><BatteryCharging size={22} /></div>
                <div className="system-grid">
                  <div className="system-stat"><span>MEMORY IN USE</span><strong>{snapshot ? `${(snapshot.usedMemoryMb / 1024).toFixed(1)} GB` : "—"}</strong><small>{snapshot ? `of ${(snapshot.totalMemoryMb / 1024).toFixed(1)} GB` : "Waiting for Windows"}</small><div className="meter"><i style={{ width: snapshot?.totalMemoryMb ? `${Math.min(100, snapshot.usedMemoryMb / snapshot.totalMemoryMb * 100)}%` : "0%" }} /></div></div>
                  <div className="system-stat"><span>PROCESSORS</span><strong>{snapshot?.cpuCount ?? "—"}</strong><small>Logical processors</small></div>
                </div>
                <div className="system-foot"><Check size={13} /> {snapshot?.osVersion ?? "Native system information unavailable"}</div>
              </div>
            )}
          </section>
        )}
        </section>
      </section>
      <div className="bottom-glow" />
    </main>
  );
}

export default App;
