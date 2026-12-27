use rusqlite::{params, Connection, OptionalExtension};
use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf, sync::Mutex};
use sysinfo::System;
use tauri::Manager;

struct AppState {
    database: Mutex<Connection>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SystemSnapshot {
    platform: String,
    os_version: String,
    total_memory_mb: u64,
    used_memory_mb: u64,
    cpu_count: usize,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct LyricResult {
    id: i64,
    #[serde(rename = "trackName")]
    name: String,
    #[serde(rename = "artistName")]
    artist: String,
    duration: Option<f64>,
    synced_lyrics: Option<String>,
    plain_lyrics: Option<String>,
}

fn database_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("mynotch.sqlite3"))
}

#[tauri::command]
fn get_system_snapshot() -> SystemSnapshot {
    let mut system = System::new_all();
    system.refresh_all();
    SystemSnapshot {
        platform: std::env::consts::OS.to_string(),
        os_version: System::long_os_version().unwrap_or_else(|| "Windows".into()),
        total_memory_mb: system.total_memory() / (1024 * 1024),
        used_memory_mb: system.used_memory() / (1024 * 1024),
        cpu_count: system.cpus().len(),
    }
}

#[tauri::command]
fn save_preference(state: tauri::State<'_, AppState>, key: String, value: String) -> Result<(), String> {
    let db = state.database.lock().map_err(|e| e.to_string())?;
    db.execute(
        "INSERT INTO preferences (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        params![key, value],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn read_preference(state: tauri::State<'_, AppState>, key: String) -> Result<Option<String>, String> {
    let db = state.database.lock().map_err(|e| e.to_string())?;
    db.query_row("SELECT value FROM preferences WHERE key=?1", params![key], |row| row.get(0))
        .optional().map_err(|e| e.to_string())
}

#[tauri::command]
async fn search_lyrics(title: String, artist: String) -> Result<Vec<LyricResult>, String> {
    let client = reqwest::Client::builder()
        .user_agent("MyNotch/0.1 (desktop lyrics lookup)")
        .build().map_err(|e| e.to_string())?;
    client.get("https://lrclib.net/api/search")
        .query(&[("track_name", title), ("artist_name", artist)])
        .send().await.map_err(|e| e.to_string())?
        .error_for_status().map_err(|e| e.to_string())?
        .json::<Vec<LyricResult>>().await.map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let path = database_path(app.handle()).map_err(std::io::Error::other)?;
            let db = Connection::open(path)?;
            db.execute_batch(
                "PRAGMA journal_mode=WAL;
                 CREATE TABLE IF NOT EXISTS preferences (
                   key TEXT PRIMARY KEY NOT NULL,
                   value TEXT NOT NULL
                 );"
            )?;
            app.manage(AppState { database: Mutex::new(db) });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_system_snapshot,
            save_preference,
            read_preference,
            search_lyrics
        ])
        .run(tauri::generate_context!())
        .expect("error while running MyNotch");
}
