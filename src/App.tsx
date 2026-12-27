import { useEffect, useMemo, useState } from "react";
import {
  Activity, AppWindow, BatteryFull, CalendarDays, Check, ChevronDown, CircleHelp,
  Clock3, CloudSun, Command, Gamepad2, Headphones, LayoutDashboard, ListTodo,
  Minus, Music2, Plus, Settings2, ShieldCheck, Sparkles, Timer,
  Wifi, X,
} from "lucide-react";
import { closeWindow, desktopAvailable, getSystemSnapshot, minimizeWindow, readPreference, savePreference, type SystemSnapshot } from "./lib/native";

type Section = "Overview" | "Dock & apps" | "Widgets" | "Focus tools" | "Music & lyrics" | "Game mode" | "Settings";
type Task = { id: number; title: string; done: boolean };

const sections: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Dock & apps", icon: AppWindow },
  { name: "Widgets", icon: CloudSun },
  { name: "Focus tools", icon: Timer },
  { name: "Music & lyrics", icon: Headphones },
  { name: "Game mode", icon: Gamepad2 },
  { name: "Settings", icon: Settings2 },
];

function App() {
  const [section, setSection] = useState<Section>("Overview");
  const [expanded, setExpanded] = useState(false);
  const [focus, setFocus] = useState(false);
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Review today's priorities", done: false },
    { id: 2, title: "Build something meaningful", done: true },
  ]);
  const [newTask, setNewTask] = useState("");
  const [snapshot, setSnapshot] = useState<SystemSnapshot | null>(null);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [notice, setNotice] = useState("All systems ready");
  const [dockEnabled, setDockEnabled] = useState(true);
  const [standbyEnabled, setStandbyEnabled] = useState(false);

  useEffect(() => {
    getSystemSnapshot().then(setSnapshot).catch(() => setNotice("System metrics unavailable"));
    readPreference("dockEnabled").then(v => v !== null && setDockEnabled(v === "true")).catch(() => {});
    readPreference("standbyEnabled").then(v => v !== null && setStandbyEnabled(v === "true")).catch(() => {});
  }, []);

  useEffect(() => {
    const clock = window.setInterval(() => setCurrentTime(new Date()), 1000);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSecondsLeft(v => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0) { setRunning(false); setNotice("Focus session complete"); }
  }, [secondsLeft]);

  const time = currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const progress = Math.max(0, Math.min(100, ((minutes * 60 - secondsLeft) / (minutes * 60)) * 100));
  const setPreference = async (key: string, value: boolean) => {
    try { await savePreference(key, String(value)); setNotice("Preference saved locally"); }
    catch { setNotice("Could not save preference"); }
  };
  const addTask = () => {
    const title = newTask.trim();
    if (!title) return;
    setTasks(items => [...items, { id: Date.now(), title, done: false }]);
    setNewTask("");
  };

  return (
    <main className="desktop">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <div className="brand"><div className="brand-mark"><span /></div><span>my<span className="brand-accent">notch</span></span><span className="version">BETA</span></div>
        <div className="topbar-center"><span className="live-dot" /> {notice}</div>
        <div className="topbar-right"><span className="system-chip"><Wifi size={13} /> Connected</span><button className="icon-button" aria-label="Help"><CircleHelp size={17} /></button><button className="window-button" aria-label="Minimize" onClick={() => void minimizeWindow()}><Minus size={16} /></button><button className="window-button close" aria-label="Close" onClick={() => void closeWindow()}><X size={16} /></button></div>
      </header>

      <section className={`notch-shell ${expanded ? "is-expanded" : ""}`}>
        <button className="notch-pill" onClick={() => setExpanded(v => !v)} aria-expanded={expanded}>
          <span className="notch-camera" /><span className="notch-status"><span className="equalizer"><i /><i /><i /><i /></span><span className="notch-time">{time}</span></span><ChevronDown size={13} className="notch-chevron" />
        </button>
        {expanded && <div className="notch-popover"><div className="popover-head"><span>MYNOTCH SPACE</span><span className="live-dot" /> LIVE</div><div className="popover-grid"><div><Music2 size={17} /><strong>Nothing playing</strong><small>Media session will appear here</small></div><div><BatteryFull size={17} /><strong>Power status</strong><small>Windows battery integration</small></div><div><CalendarDays size={17} /><strong>{new Date().toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</strong><small>Today's overview</small></div></div></div>}
      </section>

      <div className="workspace">
        <aside className="sidebar">
          <div className="sidebar-label">WORKSPACE</div>
          <nav>{sections.map(({ name, icon: Icon }) => <button key={name} className={section === name ? "nav-item active" : "nav-item"} onClick={() => setSection(name)}><Icon size={17} /><span>{name}</span>{name === "Game mode" && <span className="soon-dot" />}</button>)}</nav>
          <div className="sidebar-bottom"><div className="privacy-card"><ShieldCheck size={16} /><div><strong>Private by design</strong><small>Your data stays on this device.</small></div></div><div className="profile"><div className="avatar">M</div><div><strong>MyNotch</strong><small>{desktopAvailable ? "Windows desktop" : "Web preview"}</small></div><Settings2 size={16} /></div></div>
        </aside>

        <section className="content">
          <div className="page-heading"><div><div className="eyebrow">YOUR DESKTOP, IN FLOW</div><h1>{section === "Overview" ? "Good to see you." : section}</h1><p>{section === "Overview" ? "A calmer, more capable space for everything you do." : sectionDescriptions[section]}</p></div><button className="command-button"><Command size={14} /> Quick actions <kbd>⌘ K</kbd></button></div>

          {section === "Overview" && <div className="overview-grid">
            <div className="hero-card"><div className="hero-orb"><Sparkles size={25} /></div><div className="hero-copy"><span className="eyebrow">YOUR SPACE IS READY</span><h2>Make room for<br /><em>what matters.</em></h2><p>Your tools, updates, and focus sessions—right where you need them.</p><button className="primary-button" onClick={() => setSection("Widgets")}>Explore your workspace <span>↗</span></button></div><div className="hero-decoration">N</div></div>
            <div className="stat-card"><div className="card-top"><span>LOCAL SYSTEM</span><Activity size={16} /></div><div className="stat-value">{snapshot ? `${Math.round(snapshot.usedMemoryMb / 1024)} GB` : "—"}<small> / {snapshot ? `${Math.round(snapshot.totalMemoryMb / 1024)} GB` : "RAM"}</small></div><div className="meter"><span style={{ width: snapshot && snapshot.totalMemoryMb ? `${snapshot.usedMemoryMb / snapshot.totalMemoryMb * 100}%` : "0%" }} /></div><div className="stat-foot">{snapshot ? `${snapshot.cpuCount} logical processors · ${snapshot.osVersion}` : "Native system metrics connect in desktop build"}</div></div>
            <div className="widget-card clock-card"><div className="card-top"><span>LOCAL TIME</span><Clock3 size={16} /></div><div className="clock">{time}</div><div className="clock-date">{currentTime.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" })}</div><div className="clock-bottom"><span className="live-dot" /> System local time</div></div>
            <div className="widget-card tasks-card"><div className="card-top"><span>QUICK TASKS</span><ListTodo size={16} /></div><div className="task-list">{tasks.slice(0, 3).map(task => <label className="task-row" key={task.id}><input type="checkbox" checked={task.done} onChange={() => setTasks(items => items.map(t => t.id === task.id ? { ...t, done: !t.done } : t))} /><span>{task.title}</span></label>)}</div><div className="task-add"><input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === "Enter" && addTask()} placeholder="Add a task..." /><button onClick={addTask} aria-label="Add task"><Plus size={15} /></button></div></div>
            <div className="widget-card focus-card"><div className="card-top"><span>FOCUS TIMER</span><Timer size={16} /></div><div className="focus-content"><div className="focus-ring" style={{ background: `conic-gradient(var(--mint) ${progress}%, #292d34 0)` }}><div><strong>{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</strong><small>{running ? "FOCUSING" : "READY"}</small></div></div><div className="focus-actions"><strong>Deep work</strong><small>{minutes} minute session</small><button className="mini-button" onClick={() => { if (secondsLeft === 0) setSecondsLeft(minutes * 60); setRunning(v => !v); }}>{running ? "Pause session" : "Start focus"}</button></div></div></div>
            <div className="widget-card quick-card"><div className="card-top"><span>QUICK ACCESS</span><Command size={16} /></div><div className="quick-actions"><button onClick={() => setExpanded(v => !v)}><span><Sparkles size={17} /></span>Notch space</button><button onClick={() => setSection("Music & lyrics")}><span><Music2 size={17} /></span>Music</button><button onClick={() => setSection("Game mode")}><span><Gamepad2 size={17} /></span>Game mode</button><button onClick={() => setSection("Settings")}><span><Settings2 size={17} /></span>Preferences</button></div></div>
          </div>}

          {section === "Dock & apps" && <div className="feature-layout"><div className="feature-card wide"><div className="feature-icon"><AppWindow /></div><h2>Your apps, one smooth dock.</h2><p>Keep favorite apps close and launch them from a compact desktop dock. Native app discovery and pin management are in the integration queue.</p><div className="dock-preview"><div className="dock-app">W</div><div className="dock-app">◈</div><div className="dock-app">⌘</div><div className="dock-app">▣</div><div className="dock-app add">+</div></div><div className="setting-row"><div><strong>Show desktop dock</strong><small>Keep your dock available while working</small></div><button className={dockEnabled ? "toggle on" : "toggle"} onClick={() => { setDockEnabled(v => !v); void setPreference("dockEnabled", !dockEnabled); }} /></div></div><div className="feature-card"><span className="eyebrow">DESIGNED FOR FLOW</span><h3>Less hunting.<br />More doing.</h3><p>Favorites, running indicators, window previews, and multi-display positioning.</p></div></div>}

          {section === "Widgets" && <div className="widget-gallery">{[{icon: Clock3,title:"Clock & date",desc:"Minimal clocks, world time, and date layouts."},{icon: CloudSun,title:"Weather",desc:"Current conditions and forecasts through an optional provider."},{icon: CalendarDays,title:"Calendar",desc:"Your agenda and upcoming events."},{icon: ListTodo,title:"Tasks & notes",desc:"Quick capture, checklists, and local notes."},{icon: BatteryFull,title:"Battery",desc:"Power status and battery health where available."},{icon: Wifi,title:"Connectivity",desc:"Network and Bluetooth status."}].map(({icon: Icon,title,desc}) => <div className="gallery-item" key={title}><span><Icon size={19} /></span><strong>{title}</strong><p>{desc}</p><small>WIDGET MODULE</small></div>)}</div>}

          {section === "Focus tools" && <div className="focus-page"><div className="feature-card focus-main"><span className="eyebrow">STAY IN YOUR ZONE</span><h2>Make focus a habit.</h2><div className="large-timer">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</div><div className="timer-presets">{[15,25,45,60].map(n => <button key={n} className={minutes === n ? "selected" : ""} onClick={() => { setMinutes(n); setSecondsLeft(n * 60); setRunning(false); }}>{n} min</button>)}</div><button className="primary-button" onClick={() => { if (secondsLeft === 0) setSecondsLeft(minutes * 60); setRunning(v => !v); }}>{running ? "Pause focus" : "Start focus session"}</button></div><div className="feature-card"><Timer size={20} /><h3>Pomodoro, your way.</h3><p>Flexible work blocks, short breaks, and long breaks. Session persistence and notification integration will be added with the native Windows layer.</p></div></div>}

          {section === "Music & lyrics" && <div className="music-layout"><div className="music-card"><div className="album-art"><Music2 size={38} /><span>MYNOTCH AUDIO</span></div><div className="music-info"><span className="eyebrow">WINDOWS MEDIA SESSION</span><h2>Nothing playing yet</h2><p>Start music in a supported Windows app. MyNotch will connect to the active media session in a future native integration.</p><div className="media-controls"><button disabled>◀◀</button><button className="play-button" disabled>▶</button><button disabled>▶▶</button></div></div></div><div className="feature-card"><Headphones size={20} /><h3>Lyrics that follow along.</h3><p>LRCLIB search and synced-lyrics rendering are planned. Lyrics will be available without a subscription.</p><div className="lyric-preview"><span>♪ Your music, your moment</span><strong>Every line in time.</strong><span>♪ Synchronized lyrics</span></div></div></div>}

          {section === "Game mode" && <div className="game-layout"><div className="feature-card game-hero"><Gamepad2 size={23} /><span className="eyebrow">PLAY WITHOUT THE NOISE</span><h2>Game mode</h2><p>A focused gaming overlay with session insights and notification quiet hours. Hardware metrics depend on supported drivers and APIs.</p><button className={focus ? "primary-button muted" : "primary-button"} onClick={() => setFocus(v => !v)}>{focus ? "Disable focus mode" : "Enable focus mode"}</button></div><div className="game-metrics"><div><span>CPU</span><strong>—</strong><small>Native metrics pending</small></div><div><span>GPU</span><strong>—</strong><small>Driver metrics pending</small></div><div><span>FPS</span><strong>—</strong><small>Per-game integration pending</small></div><div><span>SESSION</span><strong>{focus ? "ON" : "OFF"}</strong><small>Quiet mode</small></div></div></div>}

          {section === "Settings" && <div className="settings-layout"><div className="feature-card"><span className="eyebrow">PERSONALIZATION</span><h2>Make it yours.</h2><div className="setting-row"><div><strong>Standby experience</strong><small>Enable the full-screen clock and media canvas</small></div><button className={standbyEnabled ? "toggle on" : "toggle"} onClick={() => { setStandbyEnabled(v => !v); void setPreference("standbyEnabled", !standbyEnabled); }} /></div><div className="setting-row"><div><strong>Focus mode</strong><small>Quiet non-essential distractions</small></div><button className={focus ? "toggle on" : "toggle"} onClick={() => setFocus(v => !v)} /></div><div className="setting-row"><div><strong>Launch at startup</strong><small>Windows startup registration is not connected yet</small></div><button className="toggle" disabled /></div></div><div className="feature-card"><ShieldCheck size={21} /><h3>Privacy & data</h3><p>Preferences are stored locally. Network services such as weather and lyrics are only used when requested. No account or telemetry is required.</p><div className="privacy-line"><Check size={15} /> Local-first settings</div><div className="privacy-line"><Check size={15} /> No subscription gates</div><div className="privacy-line"><Check size={15} /> No default analytics</div></div></div>}
          <footer className="footer"><span>MYNOTCH · MADE FOR YOUR FLOW</span><span>{desktopAvailable ? "NATIVE DESKTOP" : "PREVIEW MODE"} · v0.1.0</span></footer>
        </section>
      </div>
    </main>
  );
}

const sectionDescriptions: Record<Section, string> = {
  "Overview": "Your desktop, in one calm workspace.",
  "Dock & apps": "Your favorite tools, always within reach.",
  "Widgets": "Useful information at a glance.",
  "Focus tools": "Protect your attention and find your rhythm.",
  "Music & lyrics": "Your soundtrack, without breaking flow.",
  "Game mode": "A quieter desktop for your gaming sessions.",
  "Settings": "Tune MyNotch to work the way you do.",
};

export default App;