import { useSelector, useDispatch } from 'react-redux';
import {
  selectLastCalled,
  selectCalledNumbers,
  selectGameStatus,
  callNumber,
} from './gameSlice';

function CallerPanel() {
  const dispatch = useDispatch();
  const lastCalled = useSelector(selectLastCalled);
  const calledNumbers = useSelector(selectCalledNumbers);
  const status = useSelector(selectGameStatus);

  const isDisabled = status !== 'playing';

  return (
    <div className="caller-panel">
      <div className="last-called" key={lastCalled}>
        {lastCalled !== null ? lastCalled : '—'}
      </div>

      <button
        onClick={() => dispatch(callNumber())}
        disabled={isDisabled}
      >
        Call Number
      </button>

      <ul className="called-history">
        {calledNumbers.map((num, i) => (
          <li key={i}>{num}</li>
        ))}
      </ul>
    </div>
  );
}

export default CallerPanel;
