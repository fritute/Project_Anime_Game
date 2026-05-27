import React from 'react';
import { GameMode } from '../types/anime';

interface MenuProps {
  onSelectMode: (mode: GameMode) => void;
}

export const Menu: React.FC<MenuProps> = ({ onSelectMode }) => {
  const gameModes = [
    {
      mode: 'anime' as GameMode,
      title: '🎬 Adivinhe o Anime',
      description: 'Veja um poster e adivinhe qual é o anime!',
      color: '#ff6b6b',
    },
    {
      mode: 'character' as GameMode,
      title: '👤 Adivinhe o Personagem',
      description: 'Identifique personagens populares de anime!',
      color: '#4ecdc4',
    },
    {
      mode: 'manga' as GameMode,
      title: '📚 Adivinhe o Mangá',
      description: 'Reconheça capas de mangás famosos!',
      color: '#95e1d3',
    },
    {
      mode: 'studio' as GameMode,
      title: '🏢 Adivinhe o Estúdio',
      description: 'Descubra qual estúdio produziu o anime!',
      color: '#f38181',
    },
  ];

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h1 className="menu-title">🎮 Anime Quiz Game</h1>
        <p className="menu-subtitle">Teste seus conhecimentos sobre animes!</p>
      </div>
      <div className="game-modes-grid">
        {gameModes.map((game) => (
          <button
            key={game.mode}
            className="game-mode-card"
            onClick={() => onSelectMode(game.mode)}
            style={{ borderColor: game.color }}
          >
            <div className="game-mode-content">
              <h2 className="game-mode-title">{game.title}</h2>
              <p className="game-mode-description">{game.description}</p>
            </div>
            <div className="play-button" style={{ backgroundColor: game.color }}>
              Jogar →
            </div>
          </button>
        ))}
      </div>
      <div className="menu-footer">
        <p>Powered by Jikan API</p>
      </div>
    </div>
  );
};
