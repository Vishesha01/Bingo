import { createSlice } from '@reduxjs/toolkit';
import { generateCard } from './cardGenerator';
import { checkWin } from './winDetector';

/**
 * Builds a shuffled array of numbers 1–75 using Fisher-Yates.
 * @returns {number[]}
 */
function buildNumberPool() {
  const pool = Array.from({ length: 75 }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/**
 * @typedef {Object} Cell
 * @property {number|'FREE'} value
 * @property {boolean} marked
 * @property {boolean} winning
 */

/**
 * @typedef {Object} GameState
 * @property {Cell[][]} card
 * @property {number[]} calledNumbers
 * @property {number[]} numberPool
 * @property {'playing'|'won'|'no_winner'} status
 * @property {[number,number][]|null} winningCells
 */

/** @type {GameState} */
const initialState = {
  card: generateCard(),
  calledNumbers: [],
  numberPool: buildNumberPool(),
  status: 'playing',
  winningCells: null,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    newGame(state) {
      state.card = generateCard();
      state.calledNumbers = [];
      state.numberPool = buildNumberPool();
      state.status = 'playing';
      state.winningCells = null;
    },
    callNumber(state) {
      if (state.status !== 'playing') return;
      if (state.numberPool.length === 0) {
        state.status = 'no_winner';
        return;
      }
      const number = state.numberPool.pop();
      state.calledNumbers.push(number);
      if (state.numberPool.length === 0) {
        state.status = 'no_winner';
      }
    },
    markCell(state, action) {
      const { row, col } = action.payload;
      const cell = state.card[row][col];

      // No-op if already marked or number not called
      if (cell.marked) return;
      if (!state.calledNumbers.includes(cell.value)) return;

      cell.marked = true;

      // Check for a win
      const winResult = checkWin(state.card);
      if (winResult) {
        state.status = 'won';
        state.winningCells = winResult.cells;
        for (const [r, c] of winResult.cells) {
          state.card[r][c].winning = true;
        }
      }
    },
  },
});

export const { newGame, callNumber, markCell } = gameSlice.actions;

export default gameSlice.reducer;

// Selectors
export const selectCard = (state) => state.game.card;
export const selectCalledNumbers = (state) => state.game.calledNumbers;
export const selectLastCalled = (state) => {
  const called = state.game.calledNumbers;
  return called.length > 0 ? called[called.length - 1] : null;
};
export const selectGameStatus = (state) => state.game.status;
export const selectWinningCells = (state) => state.game.winningCells;
export const selectRemainingCount = (state) => state.game.numberPool.length;
