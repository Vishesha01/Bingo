import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import BingoCell from './BingoCell';
import { selectCard, selectCalledNumbers, markCell } from './gameSlice';

const BINGO_LETTERS = ['B', 'I', 'N', 'G', 'O'];

function BingoCard() {
  const dispatch = useDispatch();
  const card = useSelector(selectCard);
  const calledNumbers = useSelector(selectCalledNumbers);

  // Track which cells are showing the invalid-click animation: key = "row-col"
  const [invalidCells, setInvalidCells] = useState({});

  function handleCellClick(row, col) {
    const cell = card[row][col];
    const isCalled = calledNumbers.includes(cell.value) || cell.value === 'FREE';

    if (!isCalled) {
      // Temporarily add invalid-click class for 200ms
      const key = `${row}-${col}`;
      setInvalidCells((prev) => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setInvalidCells((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }, 200);
      return;
    }

    dispatch(markCell({ row, col }));
  }

  return (
    <div className="bingo-card">
      {/* BINGO header row */}
      <div className="bingo-header">
        {BINGO_LETTERS.map((letter) => (
          <div key={letter} className="bingo-header-cell">
            {letter}
          </div>
        ))}
      </div>

      {/* 5×5 grid */}
      <div className="bingo-grid">
        {card.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            const key = `${rowIdx}-${colIdx}`;
            const isInvalid = !!invalidCells[key];
            return (
              <div
                key={key}
                className={isInvalid ? 'invalid-click' : ''}
              >
                <BingoCell
                  cell={cell}
                  onClick={() => handleCellClick(rowIdx, colIdx)}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default BingoCard;
