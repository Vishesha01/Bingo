import { Provider } from 'react-redux';
import bingoStore from './bingo/store';
import BingoGame from './bingo/BingoGame';

const App = () => {
  return (
    <Provider store={bingoStore}>
      <BingoGame />
    </Provider>
  );
};

export default App;
