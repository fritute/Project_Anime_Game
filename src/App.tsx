import { useState } from 'react';
import { GameMode } from './types/anime';
import { Menu } from './components/Menu';
import { GuessAnime } from './games/GuessAnime';
import { GuessCharacter } from './games/GuessCharacter';
import { GuessManga } from './games/GuessManga';
import { GuessStudio } from './games/GuessStudio';
import { DailyCharacterGuess } from './games/DailyCharacterGuess';
import { DailyBlurredPoster } from './games/DailyBlurredPoster';
import { CharacterGuessInfinite } from './games/CharacterGuessInfinite';
import { useTheme } from './hooks/useTheme';
import './App.css';

function App() {
  const [currentMode, setCurrentMode] = useState<GameMode | null>(null);
  const { theme, setTheme, toggleTheme } = useTheme();

  const handleSelectMode = (mode: GameMode) => {
    setCurrentMode(mode);
  };

  const handleBackToMenu = () => {
    setCurrentMode(null);
  };

  if (currentMode === null) {
    return <Menu onSelectMode={handleSelectMode} theme={theme} setTheme={setTheme} toggleTheme={toggleTheme} />;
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
    case 'daily-character':
      return <DailyCharacterGuess onBackToMenu={handleBackToMenu} />;
    case 'daily-blurred':
      return <DailyBlurredPoster onBackToMenu={handleBackToMenu} />;
    case 'character-guess-infinite':
      return <CharacterGuessInfinite onBackToMenu={handleBackToMenu} />;
    default:
      return <Menu onSelectMode={handleSelectMode} theme={theme} toggleTheme={toggleTheme} />;
  }
}

export default App;
