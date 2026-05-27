import { useState, useEffect } from 'react';
import { GameState, GameMode } from '../types/anime';

const STORAGE_KEY = 'anime-game-stats';

export function useGame(mode: GameMode) {
  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}-${mode}`);
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      score: 0,
      streak: 0,
      bestStreak: 0,
      totalGames: 0,
    };
  });

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}-${mode}`, JSON.stringify(gameState));
  }, [gameState, mode]);

  const addScore = (points: number) => {
    setGameState((prev) => ({
      ...prev,
      score: prev.score + points,
      streak: prev.streak + 1,
      bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
      totalGames: prev.totalGames + 1,
    }));
  };

  const resetStreak = () => {
    setGameState((prev) => ({
      ...prev,
      streak: 0,
      totalGames: prev.totalGames + 1,
    }));
  };

  const resetGame = () => {
    setGameState({
      score: 0,
      streak: 0,
      bestStreak: 0,
      totalGames: 0,
    });
    localStorage.removeItem(`${STORAGE_KEY}-${mode}`);
  };

  return {
    gameState,
    addScore,
    resetStreak,
    resetGame,
  };
}
