const QUOTE_KEY = 'your-energy-quote';
const FAVORITES_KEY = 'your-energy-favorites';

export function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function getCachedQuote() {
  try {
    const raw = localStorage.getItem(QUOTE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.date === getTodayKey() && parsed?.quote) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCachedQuote({ quote, author }) {
  try {
    localStorage.setItem(
      QUOTE_KEY,
      JSON.stringify({ quote, author, date: getTodayKey() })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function getFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function isFavorite(id) {
  return getFavorites().some(item => item._id === id);
}

export function addFavorite(exercise) {
  const favorites = getFavorites();
  if (!favorites.some(item => item._id === exercise._id)) {
    favorites.push(exercise);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }
  return favorites;
}

export function removeFavorite(id) {
  const next = getFavorites().filter(item => item._id !== id);
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  return next;
}
