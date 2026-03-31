# Implementation Plan: Bingo Game

## Overview

Implement a browser-based single-player Bingo game inside the existing `frontend/` Vite + React + Redux Toolkit project. All game logic lives in a Redux slice; utility functions (`cardGenerator`, `winDetector`) are pure and independently testable. State is persisted to `sessionStorage`. Tests use Vitest and fast-check.

## Tasks

- [x] 1. Install dependencies and set up project structure
  - Run `npm install -D vitest fast-check @testing-library/react @testing-library/user-event` inside `frontend/`
  - Add `test` script to `frontend/package.json`: `"test": "vitest --run"`
  - Configure Vitest in `frontend/vite.config.js` (add `test` block with `environment: 'jsdom'`)
  - Create directory structure: `frontend/src/bingo/` for all bingo source files and `frontend/src/bingo/__tests__/` for tests
  - _Requirements: all_

- [x] 2. Implement `cardGenerator` utility
  - [x] 2.1 Create `frontend/src/bingo/cardGenerator.js`
    - Export `generateCard()` returning a 5×5 array of `{ value, marked, winning }` objects
    - Apply Column_Range rules: B 1–15, I 16–30, N 31–45, G 46–60, O 61–75
    - Set center cell `(2,2)` to `{ value: 'FREE', marked: true, winning: false }`
    - Ensure all numeric values on the card are unique
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 2.2 Write property test for `cardGenerator` — Property 1: Column range invariant
    - **Property 1: Column range invariant**
    - **Validates: Requirements 1.1**
    - File: `frontend/src/bingo/__tests__/cardGenerator.test.js`
    - Tag: `// Feature: bingo-game, Property 1: Column range invariant`

  - [x] 2.3 Write property test for `cardGenerator` — Property 2: Card uniqueness and FREE center
    - **Property 2: Card uniqueness and FREE center**
    - **Validates: Requirements 1.2, 1.3, 1.4**
    - File: `frontend/src/bingo/__tests__/cardGenerator.test.js`
    - Tag: `// Feature: bingo-game, Property 2: Card uniqueness and FREE center`

- [x] 3. Implement `winDetector` utility
  - [x] 3.1 Create `frontend/src/bingo/winDetector.js`
    - Export `checkWin(card)` returning `{ cells: [[row,col], ...] }` or `null`
    - Check all 5 rows, all 5 columns, and both main diagonals
    - A win requires all 5 cells in a line to have `marked: true`
    - _Requirements: 4.1, 4.5_

  - [x] 3.2 Write property test for `winDetector` — Property 7: Win detection correctness
    - **Property 7: Win detection correctness**
    - **Validates: Requirements 4.2, 4.3, 4.5**
    - File: `frontend/src/bingo/__tests__/winDetector.test.js`
    - Tag: `// Feature: bingo-game, Property 7: Win detection correctness`
    - Use `fc.array(fc.boolean(), { minLength: 25, maxLength: 25 })` to generate marked grids

  - [x] 3.3 Write unit tests for `winDetector`
    - Test full row 0 win, full column 4 win, main diagonal win, anti-diagonal win
    - Test a board with no win
    - File: `frontend/src/bingo/__tests__/winDetector.test.js`
    - _Requirements: 4.1, 4.5_

- [x] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement `gameSlice` Redux slice
  - [x] 5.1 Create `frontend/src/bingo/gameSlice.js` with initial state and `newGame` action
    - Define `GameState` shape: `{ card, calledNumbers, numberPool, status, winningCells }`
    - Implement `newGame` reducer: call `generateCard()`, reset `calledNumbers` to `[]`, build `numberPool` as shuffled 1–75, set `status` to `'playing'`, clear `winningCells`
    - Export selectors: `selectCard`, `selectCalledNumbers`, `selectLastCalled`, `selectGameStatus`, `selectWinningCells`, `selectRemainingCount`
    - _Requirements: 5.1, 5.2, 5.3_

  - [x] 5.2 Add `callNumber` action to `gameSlice`
    - Draw one number from `numberPool`, append to `calledNumbers`, remove from `numberPool`
    - If `numberPool` is empty after draw, set `status` to `'no_winner'`
    - No-op if `status` is not `'playing'`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [x] 5.3 Add `markCell` action to `gameSlice`
    - Accept `{ row, col }` payload
    - Mark the cell only if its `value` is in `calledNumbers` and it is not already marked
    - After marking, call `checkWin(card)`; if a win is found, set `status` to `'won'` and populate `winningCells`, and set `winning: true` on each winning cell
    - No-op if cell is already marked or number not called
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4_

  - [x] 5.4 Write property tests for `gameSlice` — Properties 3, 4, 5, 6, 8, 9, 10
    - **Property 3: Call draws from pool without repetition** — Validates: Requirements 2.1, 2.5
    - **Property 4: Call history and last-called consistency** — Validates: Requirements 2.2, 2.3
    - **Property 5: Cell marking respects called numbers** — Validates: Requirements 3.1, 3.2, 3.3
    - **Property 6: Marked cells are never un-marked** — Validates: Requirements 3.4
    - **Property 8: No calls accepted after win** — Validates: Requirements 4.4
    - **Property 9: New game produces clean state** — Validates: Requirements 5.1, 5.2
    - **Property 10: Remaining count is consistent** — Validates: Requirements 5.3
    - File: `frontend/src/bingo/__tests__/gameSlice.test.js`
    - Tags: `// Feature: bingo-game, Property {N}: {property_text}` per test

  - [x] 5.5 Write unit tests for `gameSlice` edge cases
    - Test "no winner" path after all 75 numbers are called
    - Test that `callNumber` is a no-op when `status` is `'won'`
    - File: `frontend/src/bingo/__tests__/gameSlice.test.js`
    - _Requirements: 2.4, 4.4_

- [x] 6. Implement `sessionStorage` persistence
  - [x] 6.1 Create `frontend/src/bingo/persistence.js`
    - Export `saveState(state)` — serializes `GameState` to `sessionStorage` under key `bingo-game`
    - Export `loadState()` — deserializes and returns `GameState`, or `null` on missing/corrupt data
    - Wrap deserialization in try/catch; return `null` on any error
    - _Requirements: 5.4_

  - [x] 6.2 Wire persistence into the Redux store in `frontend/src/bingo/store.js`
    - Create a dedicated store file for the bingo game using `configureStore` from Redux Toolkit
    - Subscribe to store changes and call `saveState` on each update
    - Pass `loadState()` result as `preloadedState`; fall back to `undefined` (fresh state) if `null`
    - _Requirements: 5.4_

  - [x] 6.3 Write property test for persistence — Property 11: Session storage round-trip
    - **Property 11: Session storage round-trip**
    - **Validates: Requirements 5.4**
    - File: `frontend/src/bingo/__tests__/persistence.test.js`
    - Tag: `// Feature: bingo-game, Property 11: Session storage round-trip`

  - [x] 6.4 Write unit test for corrupt sessionStorage fallback
    - Simulate corrupt JSON in sessionStorage; assert `loadState()` returns `null`
    - File: `frontend/src/bingo/__tests__/persistence.test.js`
    - _Requirements: 5.4_

- [x] 7. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 8. Build React UI components
  - [x] 8.1 Create `frontend/src/bingo/BingoCell.jsx`
    - Props: `cell` (`{ value, marked, winning }`), `onClick`
    - Render the cell value (or "FREE"), apply CSS classes for `marked` and `winning` states
    - Minimum 44×44 CSS pixels per cell (touch target requirement)
    - _Requirements: 3.2, 3.3, 4.3, 6.2, 6.3_

  - [x] 8.2 Write unit tests for `BingoCell`
    - Test renders "FREE" for center cell
    - Test applies `marked` CSS class when `cell.marked` is true
    - File: `frontend/src/bingo/__tests__/BingoCell.test.jsx`
    - _Requirements: 6.3_

  - [x] 8.3 Create `frontend/src/bingo/BingoCard.jsx`
    - Render a 5×5 grid of `BingoCell` components using `selectCard`
    - Dispatch `markCell({ row, col })` on cell click
    - Show visual feedback (e.g., shake animation or muted style) when clicking an uncalled cell
    - _Requirements: 3.1, 3.2, 3.3, 6.1, 6.2_

  - [x] 8.4 Create `frontend/src/bingo/CallerPanel.jsx`
    - Display the last called number prominently with a CSS animation on change (e.g., fade-in or scale)
    - Render a "Call Number" button; disable it when `status` is not `'playing'`
    - Render the full `calledNumbers` history list
    - Dispatch `callNumber` on button click
    - _Requirements: 2.2, 2.3, 4.4, 6.1, 6.4_

  - [x] 8.5 Write unit test for `CallerPanel`
    - Test "Call Number" button is disabled when `status` is `'won'`
    - File: `frontend/src/bingo/__tests__/CallerPanel.test.jsx`
    - _Requirements: 4.4_

  - [x] 8.6 Create `frontend/src/bingo/StatusBar.jsx`
    - Display remaining uncalled number count using `selectRemainingCount`
    - Show win notification when `status` is `'won'`
    - Show "No Winner" message when `status` is `'no_winner'`
    - Render a "New Game" button that dispatches `newGame`
    - _Requirements: 2.4, 4.2, 5.1, 5.3, 6.1_

  - [x] 8.7 Create `frontend/src/bingo/BingoGame.jsx` (root bingo component)
    - Compose `BingoCard`, `CallerPanel`, and `StatusBar` into a single-screen layout
    - Use CSS to ensure no scrolling on viewports ≥768 px wide
    - _Requirements: 6.1_

  - [x] 8.8 Create `frontend/src/bingo/BingoGame.css` (or CSS module)
    - Style the card grid, cells (min 44×44 px), called number display, history list, and status bar
    - Implement the called-number animation (CSS keyframe)
    - Responsive layout: single column on mobile, side-by-side on ≥768 px
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 9. Wire bingo game into the app entry point
  - [x] 9.1 Update `frontend/src/App.jsx`
    - Replace the existing TodoApp with the bingo Redux `store` (from `bingo/store.js`) and render `BingoGame`
    - Wrap with `<Provider store={bingoStore}>`
    - _Requirements: 5.4_

- [x] 10. Final checkpoint — Ensure all tests pass
  - Run `npm test` inside `frontend/`; ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check with `{ numRuns: 100 }` and include the tag comment `// Feature: bingo-game, Property {N}: ...`
- The bingo store is separate from any existing Redux store in the project
