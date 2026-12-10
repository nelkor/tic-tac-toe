export const BOARD_SIZE = 8;
export const WIN_LENGTH = 4;

export type Player = 'X' | 'O';
export type Cell = Player | null;

export interface GameState {
  board: Cell[];
  currentPlayer: Player;
  winner: Player | null;
  winningCells: number[];
  status: 'playing' | 'won' | 'draw';
  movesCount: number;
}

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
] as const;

export function getRandomPlayer(): Player {
  return Math.random() < 0.5 ? 'X' : 'O';
}

export function createGame(firstPlayer: Player): GameState {
  return {
    board: Array<Cell>(BOARD_SIZE * BOARD_SIZE).fill(null),
    currentPlayer: firstPlayer,
    winner: null,
    winningCells: [],
    status: 'playing',
    movesCount: 0,
  };
}

function getWinningCells(board: Cell[], index: number, player: Player): number[] {
  const row = Math.floor(index / BOARD_SIZE);
  const column = index % BOARD_SIZE;
  const winningCells = new Set<number>();

  for (const [rowStep, columnStep] of DIRECTIONS) {
    const line = [index];

    for (const direction of [-1, 1]) {
      let nextRow = row + rowStep * direction;
      let nextColumn = column + columnStep * direction;

      while (
        nextRow >= 0 &&
        nextRow < BOARD_SIZE &&
        nextColumn >= 0 &&
        nextColumn < BOARD_SIZE &&
        board[nextRow * BOARD_SIZE + nextColumn] === player
      ) {
        line.push(nextRow * BOARD_SIZE + nextColumn);
        nextRow += rowStep * direction;
        nextColumn += columnStep * direction;
      }
    }

    if (line.length >= WIN_LENGTH) {
      line.forEach((cell) => winningCells.add(cell));
    }
  }

  return [...winningCells].sort((left, right) => left - right);
}

export function makeMove(state: GameState, index: number): GameState {
  if (
    state.status !== 'playing' ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= state.board.length ||
    state.board[index] !== null
  ) {
    return state;
  }

  const board = [...state.board];
  const player = state.currentPlayer;
  board[index] = player;

  const winningCells = getWinningCells(board, index, player);
  const movesCount = state.movesCount + 1;
  const status = winningCells.length > 0
    ? 'won'
    : movesCount === board.length
      ? 'draw'
      : 'playing';

  return {
    board,
    currentPlayer: status === 'playing' ? (player === 'X' ? 'O' : 'X') : player,
    winner: status === 'won' ? player : null,
    winningCells,
    status,
    movesCount,
  };
}
