import React from 'react';
import { GameState } from '../types/anime';

interface HeaderProps {
  gameState: GameState;
  mode: string;
  onBackToMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ gameState, mode, onBackToMenu }) => {
  return (
    <header className="header">
      <div className="header-content">
        <button onClick={onBackToMenu} className="back-button">
          ← Menu Principal
        </button>
        <div className="header-info">
          <h1 className="game-title">🎮 Anime Quiz Game</h1>
          <p className="game-mode">{mode}</p>
        </div>
      </div>
      <div className="stats">
        <div className="stat-item">
          <span className="stat-label">Pontuação:</span>
          <span className="stat-value">{gameState.score}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Sequência:</span>
          <span className="stat-value">{gameState.streak} 🔥</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Melhor Sequência:</span>
          <span className="stat-value">{gameState.bestStreak} ⭐</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total de Jogos:</span>
          <span className="stat-value">{gameState.totalGames}</span>
        </div>
      </div>
    </header>
  );
};
