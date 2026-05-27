import React, { useState, useEffect, useRef } from 'react';
import { GameMode } from '../types/anime';
import { Theme } from '../hooks/useTheme';

interface MenuProps {
  onSelectMode: (mode: GameMode) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const Menu: React.FC<MenuProps> = ({ onSelectMode, theme, setTheme, toggleTheme }) => {
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const themeSelectorRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (themeSelectorRef.current && !themeSelectorRef.current.contains(event.target as Node)) {
        setShowThemeSelector(false);
      }
    };

    if (showThemeSelector) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showThemeSelector]);
  
  const themes = [
    { value: 'dark' as Theme, label: 'Preto', icon: '⬛', color: '#000000' },
    { value: 'light' as Theme, label: 'Branco', icon: '⬜', color: '#FFFFFF' },
    { value: 'blue' as Theme, label: 'Azul', icon: '🔵', color: '#00d4ff' },
    { value: 'purple' as Theme, label: 'Roxo', icon: '🟣', color: '#d946ef' },
    { value: 'green' as Theme, label: 'Verde', icon: '🟢', color: '#84cc16' },
    { value: 'red' as Theme, label: 'Vermelho', icon: '🔴', color: '#f97316' },
  ];
  
  const gameModes = [
    {
      mode: 'anime' as GameMode,
      title: 'Adivinhe o Anime',
      description: 'Veja um poster e adivinhe qual é o anime',
      color: '#D4AF37',
      category: 'classic',
    },
    {
      mode: 'character' as GameMode,
      title: 'Adivinhe o Personagem',
      description: 'Identifique personagens populares de anime',
      color: '#C9A05C',
      category: 'classic',
    },
    {
      mode: 'manga' as GameMode,
      title: 'Adivinhe o Mangá',
      description: 'Reconheça capas de mangás famosos',
      color: '#B8964F',
      category: 'classic',
    },
    {
      mode: 'studio' as GameMode,
      title: 'Adivinhe o Estúdio',
      description: 'Descubra qual estúdio produziu o anime',
      color: '#A88742',
      category: 'classic',
    },
    {
      mode: 'daily-character' as GameMode,
      title: 'Desafio Diário - Personagem',
      description: 'Adivinhe o personagem do dia - Atualiza a cada 24h',
      color: '#FFD700',
      category: 'daily',
      badge: 'DIÁRIO',
    },
    {
      mode: 'daily-blurred' as GameMode,
      title: 'Desafio Diário - Poster Borrado',
      description: 'Descubra o anime com o poster borrado - Atualiza a cada 24h',
      color: '#FFC700',
      category: 'daily',
      badge: 'DIÁRIO',
    },
    {
      mode: 'character-guess-infinite' as GameMode,
      title: 'Modo Infinito - Por Atributos',
      description: 'Jogue infinitamente adivinhando personagens por anime específico',
      color: '#D4AF37',
      category: 'infinite',
    },
  ];

  const classicModes = gameModes.filter((g) => g.category === 'classic');
  const dailyModes = gameModes.filter((g) => g.category === 'daily');
  const infiniteModes = gameModes.filter((g) => g.category === 'infinite');

  return (
    <div className="menu-container">
      <div className="theme-selector-container" ref={themeSelectorRef}>
        <button 
          className="theme-toggle" 
          onClick={() => setShowThemeSelector(!showThemeSelector)}
          title="Selecionar tema"
        >
          🎨
        </button>
        
        {showThemeSelector && (
          <div className="theme-dropdown">
            <div className="theme-dropdown-header">Escolha um tema:</div>
            <div className="theme-options">
              {themes.map((t) => (
                <button
                  key={t.value}
                  className={`theme-option ${theme === t.value ? 'active' : ''}`}
                  onClick={() => {
                    setTheme(t.value);
                    setShowThemeSelector(false);
                  }}
                  style={{ borderColor: t.color }}
                >
                  <span className="theme-icon">{t.icon}</span>
                  <span className="theme-label">{t.label}</span>
                  {theme === t.value && <span className="check-mark">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className="menu-header">
        <h1 className="menu-title">Anime Quiz Game</h1>
        <p className="menu-subtitle">Teste seus conhecimentos sobre animes</p>
      </div>

      <div className="daily-section">
        <h2 className="section-title">
          <span className="section-icon">★</span>
          Desafios Diários
        </h2>
        <p className="section-description">Novos desafios a cada 24 horas</p>
        <div className="game-modes-grid">
          {dailyModes.map((game) => (
            <button
              key={game.mode}
              className="game-mode-card daily-card"
              onClick={() => onSelectMode(game.mode)}
            >
              {game.badge && <span className="daily-badge">{game.badge}</span>}
              <div className="game-mode-content">
                <h2 className="game-mode-title">{game.title}</h2>
                <p className="game-mode-description">{game.description}</p>
              </div>
              <div className="play-button golden-button">
                Jogar Hoje →
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="classic-section">
        <h2 className="section-title">
          <span className="section-icon">▶</span>
          Modos Clássicos
        </h2>
        <p className="section-description">Jogue quantas vezes quiser</p>
        <div className="game-modes-grid">
          {classicModes.map((game) => (
            <button
              key={game.mode}
              className="game-mode-card"
              onClick={() => onSelectMode(game.mode)}
            >
              <div className="game-mode-content">
                <h2 className="game-mode-title">{game.title}</h2>
                <p className="game-mode-description">{game.description}</p>
              </div>
              <div className="play-button">
                Jogar →
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="infinite-section">
        <h2 className="section-title">
          <span className="section-icon">∞</span>
          Modo Infinito
        </h2>
        <p className="section-description">Jogue sem parar e escolha seu anime favorito</p>
        <div className="game-modes-grid">
          {infiniteModes.map((game) => (
            <button
              key={game.mode}
              className="game-mode-card infinite-card"
              onClick={() => onSelectMode(game.mode)}
            >
              <div className="game-mode-content">
                <h2 className="game-mode-title">{game.title}</h2>
                <p className="game-mode-description">{game.description}</p>
              </div>
              <div className="play-button">
                Jogar →
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="menu-footer">
        <p>Powered by Jikan API</p>
      </div>
    </div>
  );
};
