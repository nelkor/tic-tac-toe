import { useRef, type KeyboardEvent } from 'react';
import { BOARD_SIZE, type GameState } from '../../../entities/game';
import { Mark } from '../../../shared/ui';
import './game-board.scss';

interface GameBoardProps {
  game: GameState | null;
  onPlay: (index: number) => void;
}

const EMPTY_BOARD = Array<null>(BOARD_SIZE * BOARD_SIZE).fill(null);

export function GameBoard({ game, onPlay }: GameBoardProps) {
  const cells = useRef<Array<HTMLButtonElement | null>>([]);

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -BOARD_SIZE, ArrowDown: BOARD_SIZE };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    let target = index + step;
    while (target >= 0 && target < EMPTY_BOARD.length) {
      if (Math.abs(step) === 1 && Math.floor(target / BOARD_SIZE) !== Math.floor(index / BOARD_SIZE)) break;
      const cell = cells.current[target];
      if (cell && !cell.disabled) { cell.focus(); break; }
      target += step;
    }
  }

  return (
    <div className={`board-area ${game ? '' : 'board-area--idle'}`}>
      <div className="board-columns" aria-hidden="true">
        {Array.from({ length: BOARD_SIZE }, (_, index) => <span key={index}>{String.fromCharCode(65 + index)}</span>)}
      </div>
      <div className="board-rows" aria-hidden="true">
        {Array.from({ length: BOARD_SIZE }, (_, index) => <span key={index}>{index + 1}</span>)}
      </div>
      <div className="board" role="group" aria-label="Игровое поле, 8 строк и 8 столбцов">
        {(game?.board ?? EMPTY_BOARD).map((value, index) => {
          const isWinning = game?.winningCells.includes(index) ?? false;
          const label = value === 'X' ? 'крестик' : value === 'O' ? 'нолик' : 'пусто';
          return (
            <button
              key={index}
              ref={(element) => { cells.current[index] = element; }}
              className={`board-cell ${isWinning ? 'board-cell--winning' : ''}`}
              data-testid={`cell-${index}`}
              data-player={value ?? undefined}
              data-winning={isWinning || undefined}
              data-turn={game?.currentPlayer}
              aria-label={`Строка ${Math.floor(index / BOARD_SIZE) + 1}, столбец ${index % BOARD_SIZE + 1}: ${label}${isWinning ? ', победная линия' : ''}`}
              disabled={!game || game.status !== 'playing' || value !== null}
              onClick={() => onPlay(index)}
              onKeyDown={(event) => moveFocus(event, index)}
              type="button"
            >
              {value ? <Mark value={value} /> : game?.status === 'playing' && <Mark value={game.currentPlayer} className="board-cell__preview" />}
            </button>
          );
        })}
      </div>
      {!game && (
        <div className="board-welcome">
          <div className="board-welcome__marks"><Mark value="X" /><span>+</span><Mark value="O" /></div>
          <h2>Всё начинается<br />с одного хода</h2>
          <p>Выберите соперника рядом<br />и начните свою партию.</p>
        </div>
      )}
    </div>
  );
}
