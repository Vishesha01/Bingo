/**
 * Column range rules (0-indexed columns):
 *   col 0 (B): 1–15
 *   col 1 (I): 16–30
 *   col 2 (N): 31–45
 *   col 3 (G): 46–60
 *   col 4 (O): 61–75
 */
const COLUMN_RANGES = [
  { min: 1,  max: 15 },
  { min: 16, max: 30 },
  { min: 31, max: 45 },
  { min: 46, max: 60 },
  { min: 61, max: 75 },
];

/**
 * Returns a shuffled copy of an array using Fisher-Yates.
 * @param {any[]} arr
 * @returns {any[]}
 */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Generates a 5×5 Bingo card.
 * Each cell is { value: number | 'FREE', marked: boolean, winning: boolean }.
 * Center cell (row 2, col 2) is always FREE and starts marked.
 * All numeric values are unique across the card.
 *
 * @returns {Array<Array<{value: number|'FREE', marked: boolean, winning: boolean}>>}
 */
export function generateCard() {
  const card = [];

  for (let row = 0; row < 5; row++) {
    card.push([]);
    for (let col = 0; col < 5; col++) {
      card[row].push(null);
    }
  }

  // Fill each column with 5 unique random numbers from the column's range
  for (let col = 0; col < 5; col++) {
    const { min, max } = COLUMN_RANGES[col];
    const pool = [];
    for (let n = min; n <= max; n++) pool.push(n);
    const picked = shuffle(pool).slice(0, 5);

    for (let row = 0; row < 5; row++) {
      card[row][col] = { value: picked[row], marked: false, winning: false };
    }
  }

  // Set center cell to FREE
  card[2][2] = { value: 'FREE', marked: true, winning: false };

  return card;
}
