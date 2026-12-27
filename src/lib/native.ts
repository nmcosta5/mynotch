import { invoke, isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";

export type SystemSnapshot = {
  platform: string;
  osVersion: string;
  totalMemoryMb: number;
  usedMemoryMb: number;
  cpuCount: number;
};

export const desktopAvailable = isTauri();

export async function getSystemSnapshot(): Promise<SystemSnapshot | null> {
  if (!desktopAvailable) return null;
  return invoke<SystemSnapshot>("get_system_snapshot");
}

export async function savePreference(key: string, value: string): Promise<void> {
  if (!desktopAvailable) {
    localStorage.setItem(`mynotch:${key}`, value);
    return;
  }
  await invoke("save_preference", { key, value });
}

export async function readPreference(key: string): Promise<string | null> {
  if (!desktopAvailable) return localStorage.getItem(`mynotch:${key}`);
  return invoke<string | null>("read_preference", { key });
}

export async function minimizeWindow(): Promise<void> {
  if (desktopAvailable) await getCurrentWindow().minimize();
}

export async function closeWindow(): Promise<void> {
  if (desktopAvailable) await getCurrentWindow().close();
}

export async function searchLyrics(title: string, artist: string) {
  return invoke<Array<{ id: number; name: string; artist: string; duration: number | null; syncedLyrics: string | null; plainLyrics: string | null }>>(
    "search_lyrics", { title, artist },
  );
}