import { useSyncExternalStore } from "react";

const listeners = new Set();
const read = () => { try { return localStorage.getItem("saved") || "[]"; } catch { return "[]"; } };
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export default function useSaved() {
  const saved = JSON.parse(useSyncExternalStore(subscribe, read));
  const toggle = (id) => {
    const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
    try { localStorage.setItem("saved", JSON.stringify(next)); } catch { /* storage blocked */ }
    listeners.forEach((fn) => fn());
  };
  return [saved, toggle];
}
