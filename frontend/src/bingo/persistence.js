const STORAGE_KEY = 'bingo-game';

/**
 * Serializes the game slice state to sessionStorage.
 * @param {{ game: import('./gameSlice').GameState }} state - Full Redux store state
 */
export function saveState(state) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.game));
}

/**
 * Deserializes and returns the game slice state from sessionStorage.
 * @returns {import('./gameSlice').GameState | null}
 */
export function loadState() {
  try {
    const serialized = sessionStorage.getItem(STORAGE_KEY);
    if (serialized === null) return null;
    return JSON.parse(serialized);
  } catch {
    return null;
  }
}
