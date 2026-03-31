/**
 * Checks a 5×5 Bingo card for a winning line.
 * A win requires all 5 cells in a row, column, or main diagonal to have marked: true.
 *
 * @param {Array<Array<{value: number|'FREE', marked: boolean, winning: boolean}>>} card
 * @returns {{ cells: [number, number][] } | null}
 */
export function checkWin(card) {
  // Check all 5 rows
  for (let row = 0; row < 5; row++) {
    if (card[row].every(cell => cell.marked)) {
      return { cells: [[row, 0], [row, 1], [row, 2], [row, 3], [row, 4]] };
    }
  }

  // Check all 5 columns
  for (let col = 0; col < 5; col++) {
    if (card.every(row => row[col].marked)) {
      return { cells: [[0, col], [1, col], [2, col], [3, col], [4, col]] };
    }
  }

  // Check main diagonal (top-left to bottom-right)
  if ([0, 1, 2, 3, 4].every(i => card[i][i].marked)) {
    return { cells: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]] };
  }

  // Check anti-diagonal (top-right to bottom-left)
  if ([0, 1, 2, 3, 4].every(i => card[i][4 - i].marked)) {
    return { cells: [[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]] };
  }

  return null;
}
