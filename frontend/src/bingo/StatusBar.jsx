import { useSelector, useDispatch } from 'react-redux';
import { selectRemainingCount, selectGameStatus, newGame } from './gameSlice';

export default function StatusBar() {
  const dispatch = useDispatch();
  const remainingCount = useSelector(selectRemainingCount);
  const status = useSelector(selectGameStatus);

  return (
    <div className="status-bar">
      <span className="remaining-count">
        Numbers remaining: {remainingCount}
      </span>

      {status === 'won' && (
        <span className="win-notification">BINGO! You won!</span>
      )}

      {status === 'no_winner' && (
        <span className="no-winner-notification">No Winner</span>
      )}

      <button onClick={() => dispatch(newGame())}>New Game</button>
    </div>
  );
}
