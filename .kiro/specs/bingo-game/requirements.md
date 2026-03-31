# Requirements Document

## Introduction

A browser-based Bingo game built with React. Players receive a randomly generated 5x5 Bingo card with numbers. A caller draws numbers one at a time. Players mark off matching numbers on their card. The game detects winning patterns (row, column, or diagonal) and announces the winner.

## Glossary

- **Game**: The overall Bingo game session from start to finish
- **Card**: A 5x5 grid of numbers assigned to a player, with a FREE space in the center
- **Cell**: A single square on the Card containing a number or the FREE space
- **Caller**: The automated system that randomly draws and announces numbers
- **Called_Number**: A number that has been drawn by the Caller
- **Marked_Cell**: A Cell that has been selected by the player or auto-marked as FREE
- **Winning_Pattern**: A complete row, column, or diagonal of Marked_Cells on a Card
- **Number_Pool**: The set of integers from 1 to 75 used for number generation and calling
- **Column_Range**: The valid number range per column — B: 1–15, I: 16–30, N: 31–45, G: 46–60, O: 61–75

## Requirements

### Requirement 1: Card Generation

**User Story:** As a player, I want a randomly generated Bingo card, so that each game is unique and fair.

#### Acceptance Criteria

1. WHEN a new game starts, THE Card_Generator SHALL produce a 5x5 Card with numbers drawn from the Number_Pool according to Column_Range rules.
2. THE Card_Generator SHALL place a FREE space in the center cell (row 3, column 3) of every Card.
3. THE Card_Generator SHALL ensure all numbers on a single Card are unique.
4. WHEN a new game starts, THE Card_Generator SHALL mark the FREE space cell as a Marked_Cell automatically.

---

### Requirement 2: Number Calling

**User Story:** As a player, I want numbers to be called one at a time, so that I can follow the game at a comfortable pace.

#### Acceptance Criteria

1. WHEN the player triggers "Call Number", THE Caller SHALL draw one number from the remaining uncalled numbers in the Number_Pool.
2. THE Caller SHALL display the most recently Called_Number prominently on screen.
3. THE Caller SHALL maintain a visible history of all Called_Numbers in the current game session.
4. IF all 75 numbers have been called without a winner, THEN THE Caller SHALL display a "No Winner" message and end the game.
5. WHILE a game is in progress, THE Caller SHALL prevent the same number from being called more than once per game session.

---

### Requirement 3: Cell Marking

**User Story:** As a player, I want to mark cells on my card when a number is called, so that I can track my progress toward winning.

#### Acceptance Criteria

1. WHEN a Called_Number matches a number on the Card, THE Card SHALL allow the player to mark the corresponding Cell.
2. WHEN the player clicks an unmarked Cell whose number matches a Called_Number, THE Card SHALL change the Cell's visual state to Marked_Cell.
3. IF the player clicks a Cell whose number has not been called, THEN THE Card SHALL not mark the Cell and SHALL provide visual feedback indicating the action is invalid.
4. WHEN a Cell is marked, THE Card SHALL preserve the Marked_Cell state for the remainder of the game session.

---

### Requirement 4: Win Detection

**User Story:** As a player, I want the game to detect when I have Bingo, so that I know when I've won.

#### Acceptance Criteria

1. WHEN a Cell is marked, THE Win_Detector SHALL check all rows, columns, and both diagonals of the Card for a Winning_Pattern.
2. WHEN a Winning_Pattern is detected, THE Win_Detector SHALL immediately display a win notification to the player.
3. WHEN a Winning_Pattern is detected, THE Win_Detector SHALL highlight the winning row, column, or diagonal on the Card.
4. WHEN a Winning_Pattern is detected, THE Caller SHALL stop accepting "Call Number" actions.
5. THE Win_Detector SHALL recognize a Winning_Pattern as exactly 5 consecutive Marked_Cells in a complete row, column, or diagonal.

---

### Requirement 5: Game State Management

**User Story:** As a player, I want to start a new game or reset the current one, so that I can play multiple rounds.

#### Acceptance Criteria

1. WHEN the player triggers "New Game", THE Game SHALL reset the Card, clear all Called_Numbers, and generate a new Card.
2. WHEN the player triggers "New Game", THE Game SHALL reset all Marked_Cells except the FREE space, which SHALL remain marked.
3. WHILE a game is in progress, THE Game SHALL display the count of remaining uncalled numbers from the Number_Pool.
4. THE Game SHALL persist game state within the current browser session so that a page refresh does not reset an in-progress game.

---

### Requirement 6: User Interface

**User Story:** As a player, I want a clear and responsive interface, so that I can play comfortably on any device.

#### Acceptance Criteria

1. THE UI SHALL display the Bingo Card, the most recent Called_Number, and the Called_Number history on a single screen without scrolling on viewports 768px wide or larger.
2. THE UI SHALL render the Card with each Cell large enough to be tapped on a touch device (minimum 44x44 CSS pixels per Cell).
3. WHEN a Cell is in the Marked_Cell state, THE UI SHALL visually distinguish it from unmarked Cells using color or iconography.
4. WHEN the Called_Number changes, THE UI SHALL animate the new Called_Number display to draw the player's attention.
