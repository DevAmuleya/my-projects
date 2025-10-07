// src/services/threadService.js
const THREADS_KEY = 'csod_threads_v1';

function persist(list) {
  try {
    localStorage.setItem(THREADS_KEY, JSON.stringify(list));
  } catch {}
}

export function loadThreads() {
  try {
    const raw = localStorage.getItem(THREADS_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function setThreads(list) {
  persist(Array.isArray(list) ? list : []);
}

export function saveThread(thread) {
  const list = loadThreads();
  const idx = list.findIndex((t) => String(t.id) === String(thread.id));
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...thread, updatedAt: Date.now() };
  } else {
    list.unshift({ ...thread, updatedAt: Date.now() });
  }
  persist(list);
}

export function renameThread(id, title) {
  const list = loadThreads();
  const t = list.find((x) => String(x.id) === String(id));
  if (t) {
    t.title = title || 'Untitled';
    t.updatedAt = Date.now();
    persist(list);
  }
}

export function deleteThread(id) {
  const list = loadThreads().filter((t) => String(t.id) !== String(id));
  persist(list);
}
