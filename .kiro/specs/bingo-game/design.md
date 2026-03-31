# Design Document: Bingo Game

## Overview

A browser-based single-player Bingo game built with React and Redux Toolkit. The player receives a randomly generated 5×5 card, triggers number calls one at a time, marks matching cells, and the game automatically detects winning patterns (row, column, or diagonal). Game state is persisted to `sessionStorage` so a page refresh does not reset an in-progress game.

The application lives entirely in the browser — no backend required. State management uses Redux Toolkit slices. The UI is built with React functional components and CSS modules, targeting both desktop (≥768 px) and touch devices.

---

## Architecture

```mermaid
graph TD
    subgraph React UI
        A[App] --> B[BingoCard]
        A --> C[CallerPanel]
        A --> D[StatusBar]
        B --> E[BingoCell]
    end

    subgraph Redux Store
        F[gameSlice]
    end

    subgraph Utilities
        G[cardGenerator]
        H[winDetector]
    end

    A -- dispatch/select --> F
    F -- uses --> G
    F -- uses --> H
    F -- persists --> I[(sessionStorage)]
```

**Key design decisions:**

- All game logic lives in `gameSlice` (Redux Toolkit) — components are purely presentational.
- `cardGenerator` and `winDetector` are pure functions, making them trivially testable.
- `sessionStorage` (not `localStorage`) is used for persistence — state is scoped to the browser tab and cleared when the tab is closed, which matches the "current browser session" requirement.

---

## Components and Interfaces

### `gameSlice` (Redux slice)

Central state container and action dispatcher.

**Actions:**
| Action | Payload | Description |
|---|---|---|
| `newGame` | — | Generates a new card, resets all state |
| `callNumber` | — | Draws the next random uncalled number |
| `markCell` | `{ row, col }` | Marks a cell if its number has been called |

**Selectors:**
| Selector | Returns |
|---|---|
| `selectCard` | `Cell[][]` — 5×5 grid |
| `selectCalledNumbers` | `number[]` — ordered history |
| `selectLastCalled` | `number \| null` |
| `selectGameStatus` | `'playing' \| 'won' \| 'no_winner'` |
| `selectWinningCells` | `[row,col][] \| null` |
| `selectRemainingCount` | `number` |

---

### `cardGenerator` (pure utility)

```ts
generateCard(): Cell[][]
```

Produces a 5×5 grid following Column_Range rules. Center cell is always `FREE`.

---

### `winDetector` (pure utility)

```ts
checkWin(card: Cell[][]): WinResult | null
```

Returns the winning line's cell coordinates, or `null` if no win yet.

---

### React Components

| Component | Responsibility |
|---|---|
| `App` | Root — wires Redux Provider, loads persisted state |
| `BingoCard` | Renders the 5×5 grid, dispatches `markCell` |
| `BingoCell` | Single cell — displays number/FREE, applies marked/winning styles |
| `CallerPanel` | Shows last called number (animated), call button, history list |
| `StatusBar` | Remaining count, win/no-winner notification, new game button |

---

## Data Models

### `Cell`

```ts
interface Cell {
  value: number | 'FREE';  // number 1–75 or 'FREE'
  marked: boolean;          // true if marked (FREE starts true)
  winning: boolean;         // true if part of the winning line
}
```

### `GameState`

```ts
interface GameState {
  card: Cell[][];                          // 5×5 grid
  calledNumbers: number[];                 // ordered call history
  numberPool: number[];                    // remaining uncalled numbers
  status: 'playing' | 'won' | 'no_winner';
  winningCells: [number, number][] | null; // [row, col] pairs
}
```

### `WinResult`

```ts
interface WinResult {
  cells: [number, number][]; // the 5 winning [row, col] pairs
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Column range invariant

*For any* generated card, every cell in column B contains a value in 1–15, column I in 16–30, column N in 31–45, column G in 46–60, and column O in 61–75 (or is the FREE cell).

**Validates: Requirements 1.1**

---

### Property 2: Card uniqueness and FREE center

*For any* generated card, all numeric cell values are unique across the entire card, and the center cell (row 2, col 2, 0-indexed) is FREE and starts marked.

**Validates: Requirements 1.2, 1.3, 1.4**

---

### Property 3: Call draws from pool without repetition

*For any* game state, after calling a number, the called number was previously in the numberPool, is now absent from the numberPool, and appears exactly once in calledNumbers across any number of calls.

**Validates: Requirements 2.1, 2.5**

---

### Property 4: Call history and last-called consistency

*For any* sequence of call actions, calledNumbers grows by exactly one per call, and selectLastCalled always equals the last element of calledNumbers.

**Validates: Requirements 2.2, 2.3**

---

### Property 5: Cell marking respects called numbers

*For any* game state, dispatching markCell on a cell whose number is in calledNumbers marks that cell; dispatching markCell on a cell whose number is NOT in calledNumbers leaves the cell unmarked.

**Validates: Requirements 3.1, 3.2, 3.3**

---

### Property 6: Marked cells are never un-marked

*For any* game state, once a cell is marked, no subsequent action (calling more numbers, marking other cells, checking for wins) will set that cell's marked flag back to false.

**Validates: Requirements 3.4**

---

### Property 7: Win detection correctness

*For any* 5×5 card, the winDetector returns a win result if and only if there exists at least one complete row, column, or main diagonal where all 5 cells are marked; the returned winningCells contains exactly 5 [row, col] pairs belonging to that line.

**Validates: Requirements 4.2, 4.3, 4.5**

---

### Property 8: No calls accepted after win

*For any* game state with status 'won', dispatching callNumber leaves calledNumbers and numberPool unchanged.

**Validates: Requirements 4.4**

---

### Property 9: New game produces clean state

*For any* game state, after dispatching newGame, calledNumbers is empty, numberPool contains all 75 numbers, all cells except the FREE center are unmarked, and the card satisfies the column range and uniqueness invariants (Properties 1 and 2).

**Validates: Requirements 5.1, 5.2**

---

### Property 10: Remaining count is consistent

*For any* game state, selectRemainingCount equals 75 minus the length of calledNumbers.

**Validates: Requirements 5.3**

---

### Property 11: Session storage round-trip

*For any* game state, serializing it to sessionStorage and deserializing it produces a state that is structurally equivalent (same card values, same calledNumbers, same status).

**Validates: Requirements 5.4**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `markCell` on already-marked cell | No-op — state unchanged |
| `markCell` on uncalled number | No-op — state unchanged, UI shows invalid feedback |
| `callNumber` when status is 'won' or 'no_winner' | No-op — action ignored |
| `callNumber` when numberPool is empty | Transitions status to 'no_winner', no number drawn |
| Corrupt/missing sessionStorage data | Falls back to generating a fresh game state |
| Card generation infinite loop guard | Column ranges guarantee enough numbers (15 per column, 5 needed) — no guard needed |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required and complementary.

- **Unit tests** cover specific examples, integration points, and edge cases (e.g., the "no winner" path after all 75 numbers are called, corrupt sessionStorage fallback).
- **Property tests** verify universal correctness across randomly generated inputs, covering all testable acceptance criteria above.

### Tooling

| Purpose | Library |
|---|---|
| Test runner | Vitest |
| Property-based testing | `fast-check` |
| React component testing | `@testing-library/react` |

Install: `npm install -D vitest fast-check @testing-library/react @testing-library/user-event`

### Property-Based Test Configuration

- Minimum **100 iterations** per property test (fast-check default is 100; set explicitly via `{ numRuns: 100 }`).
- Each property test must include a comment tag referencing the design property:
  - Tag format: `// Feature: bingo-game, Property {N}: {property_text}`

### Property Test Mapping

| Design Property | Test file | fast-check arbitraries |
|---|---|---|
| Property 1: Column range invariant | `cardGenerator.test.ts` | `fc.constant(generateCard())` repeated |
| Property 2: Card uniqueness and FREE center | `cardGenerator.test.ts` | same |
| Property 3: Call draws from pool without repetition | `gameSlice.test.ts` | `fc.integer({ min: 1, max: 74 })` for call count |
| Property 4: Call history and last-called consistency | `gameSlice.test.ts` | same |
| Property 5: Cell marking respects called numbers | `gameSlice.test.ts` | `fc.record({ row: fc.integer(0,4), col: fc.integer(0,4) })` |
| Property 6: Marked cells are never un-marked | `gameSlice.test.ts` | sequence of random mark actions |
| Property 7: Win detection correctness | `winDetector.test.ts` | `fc.array(fc.boolean(), { minLength: 25, maxLength: 25 })` for marked grid |
| Property 8: No calls accepted after win | `gameSlice.test.ts` | won game state |
| Property 9: New game produces clean state | `gameSlice.test.ts` | arbitrary prior game state |
| Property 10: Remaining count is consistent | `gameSlice.test.ts` | any call sequence |
| Property 11: Session storage round-trip | `persistence.test.ts` | arbitrary `GameState` |

### Unit Test Coverage

- `cardGenerator`: generates valid card structure (smoke test)
- `winDetector`: specific winning boards (full row 0, full col 4, main diagonal, anti-diagonal), specific non-winning boards
- `gameSlice`: "no winner" after exhausting all 75 numbers (edge case 2.4)
- `gameSlice`: corrupt sessionStorage falls back to fresh state
- `BingoCell`: renders FREE label for center cell, applies `marked` CSS class when marked
- `CallerPanel`: "Call Number" button is disabled when status is 'won'
