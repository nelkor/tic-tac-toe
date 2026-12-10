import { BOARD_SIZE, WIN_LENGTH, type Player } from '../../../entities/game';
import { GameBoard, usePlayGame } from '../../../features/play-game';
import { Icon, Mark } from '../../../shared/ui';
import './game.scss';

export function Game() {
  const { game, startGame, playCell } = usePlayGame();
  const isPlaying = game?.status === 'playing';
  const isWon = game?.status === 'won';
  const isDraw = game?.status === 'draw';
  const title = !game ? 'Кто начнёт? Решит случай.'
    : isWon ? `${game.winner === 'X' ? 'Крестики' : 'Нолики'} победили!`
    : isDraw ? 'Ничья!'
    : `Ходят ${game.currentPlayer === 'X' ? 'крестики' : 'нолики'}`;
  const description = !game ? 'У каждого одинаковые шансы на первый ход.'
    : isWon ? 'Четыре в ряд. Красивая партия!'
    : isDraw ? 'Свободных клеток нет. Попробуем ещё раз?'
    : 'Выберите любую свободную клетку на поле.';

  return (
    <div className="game-layout">
      <section className="game-sidebar" aria-label="Управление игрой">
        <div className="game-intro">
          <span className="eyebrow">ПРОСТЫЕ ПРАВИЛА. ВАША ТАКТИКА.</span>
          <h1>Ваш ход<span>.</span></h1>
          <p>Соберите четыре фигуры в ряд.<br /> Позовите соперника — и вперёд.</p>
        </div>

        <div className="players" aria-label="Игроки">
          {(['X', 'O'] as Player[]).map((player) => {
            const active = isPlaying && game.currentPlayer === player;
            const winner = isWon && game.winner === player;
            return (
              <div key={player} className={`player player--${player.toLowerCase()} ${active || winner ? 'player--active' : ''}`}>
                <Mark value={player} />
                <span className="player__name">{player === 'X' ? 'Крестики' : 'Нолики'}</span>
                <span className="player__detail">{winner ? 'Победитель' : active ? 'Ваш ход' : 'Игрок ' + (player === 'X' ? '1' : '2')}</span>
              </div>
            );
          })}
        </div>

        <div className={`game-status ${isWon || isDraw ? 'game-status--finished' : ''}`} role="status" aria-live="polite" aria-atomic="true" data-testid="game-status">
          <div className="game-status__heading">
            {isWon || isDraw ? <Icon name="spark" /> : <span className={`status-dot ${isPlaying ? 'status-dot--active' : ''}`} />}
            <h2>{title}</h2>
          </div>
          <p>{description}</p>
        </div>

        <button className={`start-button ${isPlaying ? 'start-button--secondary' : ''}`} onClick={startGame} type="button">
          <Icon name={game ? 'restart' : 'play'} />
          {!game ? 'Начать игру' : isPlaying ? 'Начать заново' : 'Новая игра'}
        </button>
        <p className="random-note">Первый ход в каждой партии выбирается случайно</p>

        <div className="rules">
          <h2>Как победить</h2>
          <p>Соберите <strong>{WIN_LENGTH} свои фигуры подряд</strong> по горизонтали, вертикали или диагонали.</p>
          <div className="rules__line" aria-hidden="true">
            {Array.from({ length: WIN_LENGTH }, (_, index) => <span key={index}><Mark value="X" /></span>)}
            <span className="rules__check">✓</span>
          </div>
        </div>
      </section>

      <section className="game-field" aria-label="Партия">
        <div className="game-field__header">
          <div className="field-label"><span className="field-icon" aria-hidden="true">▦</span> Игровое поле <span className="field-size">{BOARD_SIZE} × {BOARD_SIZE}</span></div>
          <span className="move-counter">Ходов <strong>{String(game?.movesCount ?? 0).padStart(2, '0')}</strong><span> / {BOARD_SIZE * BOARD_SIZE}</span></span>
        </div>
        <GameBoard game={game} onPlay={playCell} />
        <div className="game-field__footer">
          <span><Icon name="people" />Два игрока, один экран</span>
          <span className="field-hint">{isWon ? 'Победная линия подсвечена' : isDraw ? 'Хорошая игра. Время для реванша.' : 'Ходите по очереди'}</span>
        </div>
      </section>
    </div>
  );
}
