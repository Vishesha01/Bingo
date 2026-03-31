import BingoCard from './BingoCard';
import CallerPanel from './CallerPanel';
import StatusBar from './StatusBar';
import './BingoGame.css';

function BingoGame() {
  return (
    <div className="bingo-game">
      <StatusBar />
      <div className="bingo-game__main">
        <BingoCard />
        <CallerPanel />
      </div>
    </div>
  );
}

export default BingoGame;
