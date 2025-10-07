// Handles localStorage persistence

const STORAGE_THREADS = 'threads';
const STORAGE_ACTIVE = 'activeThreadId';
const STORAGE_MSG_PREFIX = 'messages:';
const SESSION_LAST_ACTIVE = 'session:lastActiveAt';

export function loadThreads() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_THREADS) || '[]');
  } catch {
    return [];
  }
}
export function saveThreads(list) {
  localStorage.setItem(STORAGE_THREADS, JSON.stringify(list));
}

export function loadMessages(id) {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_MSG_PREFIX + id) || '[]');
  } catch {
    return [];
  }
}
export function saveMessages(id, msgs) {
  localStorage.setItem(STORAGE_MSG_PREFIX + id, JSON.stringify(msgs));
}

export function setActiveThread(id) {
  localStorage.setItem(STORAGE_ACTIVE, String(id));
}
export function getActiveThread() {
  return localStorage.getItem(STORAGE_ACTIVE);
}

export function setLastActive() {
  localStorage.setItem(SESSION_LAST_ACTIVE, String(Date.now()));
}
export function getLastActive() {
  const n = Number(localStorage.getItem(SESSION_LAST_ACTIVE) || 0);
  return Number.isFinite(n) ? n : 0;
}
