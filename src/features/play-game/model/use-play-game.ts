import { useState } from 'react';
import { createGame, getRandomPlayer, makeMove, type GameState } from '../../../entities/game';

export function usePlayGame() {
  const [game, setGame] = useState<GameState | null>(null);

  function startGame() {
    setGame(createGame(getRandomPlayer()));
  }

  function playCell(index: number) {
    setGame((current) => current === null ? current : makeMove(current, index));
  }

  return { game, startGame, playCell };
}
