import { useState } from 'react';
import { GameMode } from './types/anime';
import { Menu } from './components/Menu';
import { GuessAnime } from './games/GuessAnime';
import { GuessCharacter } from './games/GuessCharacter';
import { GuessManga } from './games/GuessManga';
import { GuessStudio } from './games/GuessStudio';
import './App.css';

function App() {
  const [currentMode, setCurrentMode] = useState<GameMode | null>(null);

  const handleSelectMode = (mode: GameMode) => {
    setCurrentMode(mode);
  };

  const handleBackToMenu = () => {
    setCurrentMode(null);
  };

  if (currentMode === null) {
    return <Menu onSelectMode={handleSelectMode} />;
  }

  switch (currentMode) {
    case 'anime':
      return <GuessAnime onBackToMenu={handleBackToMenu} />;
    case 'character':
      return <GuessCharacter onBackToMenu={handleBackToMenu} />;
    case 'manga':
      return <GuessManga onBackToMenu={handleBackToMenu} />;
    case 'studio':
      return <GuessStudio onBackToMenu={handleBackToMenu} />;
    default:
      return <Menu onSelectMode={handleSelectMode} />;
  }
}

export default App;
