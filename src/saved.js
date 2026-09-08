import { content } from './content.js';

const KEY = 'foods-map-favorites';
export const favorites = new Set();

export function loadSaved() {
  favorites.clear();
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(ids)) ids.filter(id => content.byId.has(id)).forEach(id => favorites.add(id));
  } catch { /* Reading and cultural exploration still work without local storage. */ }
}

function write(next) {
  // Commit storage first: quota/permission errors cannot create a false saved state.
  localStorage.setItem(KEY, JSON.stringify([...next]));
  favorites.clear();
  next.forEach(id => favorites.add(id));
  document.dispatchEvent(new CustomEvent('savedchange'));
}

export function toggleSaved(id) {
  if (!content.byId.has(id)) return;
  const next = new Set(favorites);
  if (next.has(id)) next.delete(id); else next.add(id);
  write(next);
  return favorites.has(id);
}

export const clearSaved = () => write(new Set());
