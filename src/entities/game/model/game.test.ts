import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOARD_SIZE, WIN_LENGTH, createGame, getRandomPlayer, makeMove } from './game';
import type { GameState, Player } from './game';

function playMoves(indices: number[], firstPlayer: Player = 'X'): GameState {
  return indices.reduce(makeMove, createGame(firstPlayer));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('new game', () => {
  it.each(['X', 'O'] as const)('allows %s to start with an empty 8 × 8 board', (player) => {
    const game = createGame(player);

    expect(BOARD_SIZE).toBe(8);
    expect(WIN_LENGTH).toBe(4);
    expect(game).toEqual({
      board: Array(64).fill(null),
      currentPlayer: player,
      winner: null,
      winningCells: [],
      status: 'playing',
      movesCount: 0,
    });
  });

  it('creates independent boards for different games', () => {
    expect(createGame('X').board).not.toBe(createGame('X').board);
  });

  it.each([
    [0, 'X'],
    [0.499, 'X'],
    [0.5, 'O'],
    [0.999, 'O'],
  ] as const)('selects %s randomly as %s', (randomValue, player) => {
    vi.spyOn(Math, 'random').mockReturnValue(randomValue);

    expect(getRandomPlayer()).toBe(player);
  });
});

describe('moves', () => {
  it('places alternating marks without mutating an earlier state', () => {
    const initial = createGame('O');
    const first = makeMove(initial, 0);
    const second = makeMove(first, 63);

    expect(initial.board.every((cell) => cell === null)).toBe(true);
    expect(first.board[0]).toBe('O');
    expect(first.board[63]).toBeNull();
    expect(first.currentPlayer).toBe('X');
    expect(second.board[63]).toBe('X');
    expect(second.currentPlayer).toBe('O');
    expect(second.movesCount).toBe(2);
  });

  it('ignores an occupied cell without changing the turn', () => {
    const game = makeMove(createGame('X'), 17);

    expect(makeMove(game, 17)).toBe(game);
  });

  it.each([-1, 64, 100, 0.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'ignores invalid cell index %s',
    (index) => {
      const game = createGame('X');

      expect(makeMove(game, index)).toBe(game);
    },
  );

  it('does not finish after only three consecutive marks', () => {
    const game = playMoves([0, 8, 1, 10, 2]);

    expect(game.status).toBe('playing');
    expect(game.winner).toBeNull();
    expect(game.winningCells).toEqual([]);
  });
});

describe('winning lines', () => {
  it.each([
    { direction: 'horizontal', moves: [0, 8, 1, 10, 2, 12, 3], cells: [0, 1, 2, 3] },
    { direction: 'vertical', moves: [0, 1, 8, 3, 16, 5, 24], cells: [0, 8, 16, 24] },
    { direction: 'down-right diagonal', moves: [0, 1, 9, 2, 18, 4, 27], cells: [0, 9, 18, 27] },
    { direction: 'down-left diagonal', moves: [7, 0, 14, 1, 21, 3, 28], cells: [7, 14, 21, 28] },
    { direction: 'bottom edge', moves: [60, 0, 61, 2, 62, 4, 63], cells: [60, 61, 62, 63] },
    { direction: 'joined in the middle', moves: [16, 0, 17, 2, 19, 4, 18], cells: [16, 17, 18, 19] },
    { direction: 'five joined marks', moves: [16, 0, 17, 2, 19, 4, 20, 6, 18], cells: [16, 17, 18, 19, 20] },
  ])('detects a $direction win', ({ moves, cells }) => {
    const game = playMoves(moves);

    expect(game.status).toBe('won');
    expect(game.winner).toBe('X');
    expect(game.currentPlayer).toBe('X');
    expect(game.winningCells).toEqual(cells);
  });

  it('also declares O as the winner', () => {
    const game = playMoves([0, 8, 1, 10, 2, 12, 3], 'O');

    expect(game.status).toBe('won');
    expect(game.winner).toBe('O');
  });

  it('does not wrap a horizontal line across row boundaries', () => {
    const game = playMoves([6, 16, 7, 18, 8, 20, 9]);

    expect(game.status).toBe('playing');
    expect(game.winner).toBeNull();
  });

  it.each([
    [6, 0, 15, 2, 24, 4, 33],
    [0, 16, 7, 18, 14, 20, 21],
  ])('does not wrap a diagonal across board edges', (...moves) => {
    expect(playMoves(moves).status).toBe('playing');
  });

  it('highlights both lines when one move completes two wins', () => {
    const game = createGame('X');
    for (const index of [25, 26, 28, 11, 19, 35]) {
      game.board[index] = 'X';
    }
    game.movesCount = 6;

    const result = makeMove(game, 27);

    expect(result.status).toBe('won');
    expect(result.winningCells).toEqual([11, 19, 25, 26, 27, 28, 35]);
  });

  it('ignores all further moves after a victory', () => {
    const game = playMoves([0, 8, 1, 10, 2, 12, 3]);

    expect(makeMove(game, 63)).toBe(game);
    expect(game.board[63]).toBeNull();
  });
});

describe('draw', () => {
  it('finishes a full board without a winner and locks further moves', () => {
    // Alternating rows of XXOOXXOO and OOXXOOXX have no line of four.
    const remaining = {
      X: [] as number[],
      O: [] as number[],
    };
    for (let index = 0; index < BOARD_SIZE * BOARD_SIZE; index += 1) {
      const row = Math.floor(index / BOARD_SIZE);
      const column = index % BOARD_SIZE;
      const player = (row + Math.floor(column / 2)) % 2 === 0 ? 'X' : 'O';
      remaining[player].push(index);
    }

    let game = createGame('X');
    for (let move = 0; move < BOARD_SIZE * BOARD_SIZE; move += 1) {
      expect(game.status).toBe('playing');
      const index = remaining[game.currentPlayer].shift();
      expect(index).toBeDefined();
      game = makeMove(game, index!);
    }

    expect(game.status).toBe('draw');
    expect(game.winner).toBeNull();
    expect(game.winningCells).toEqual([]);
    expect(game.movesCount).toBe(64);
    expect(game.board.every((cell) => cell !== null)).toBe(true);
    expect(makeMove(game, 0)).toBe(game);
  });
});
