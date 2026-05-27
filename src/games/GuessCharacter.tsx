import React, { useState, useEffect } from 'react';
import { Character } from '../types/anime';
import { getTopCharacters } from '../services/jikanApi';
import { useGame } from '../hooks/useGame';
import { Header } from '../components/Header';

interface GuessCharacterProps {
  onBackToMenu: () => void;
}

export const GuessCharacter: React.FC<GuessCharacterProps> = ({ onBackToMenu }) => {
  const { gameState, addScore, resetStreak } = useGame('character');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [currentCharacter, setCurrentCharacter] = useState<Character | null>(null);
  const [options, setOptions] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  useEffect(() => {
    loadCharacters();
  }, []);

  const loadCharacters = async () => {
    try {
      setLoading(true);
      const page = Math.floor(Math.random() * 5) + 1;
      const data = await getTopCharacters(page);
      setCharacters(data);
      generateQuestion(data);
    } catch (error) {
      console.error('Erro ao carregar personagens:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateQuestion = (characterList: Character[]) => {
    if (characterList.length < 4) return;

    const correctCharacter = characterList[Math.floor(Math.random() * characterList.length)];
    setCurrentCharacter(correctCharacter);

    const wrongOptions = characterList
      .filter((character) => character.mal_id !== correctCharacter.mal_id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const allOptions = [correctCharacter, ...wrongOptions].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    setFeedback(null);
    setSelectedAnswer(null);
  };

  const handleAnswer = (selectedCharacter: Character) => {
    if (feedback !== null) return;

    setSelectedAnswer(selectedCharacter.mal_id);

    if (selectedCharacter.mal_id === currentCharacter?.mal_id) {
      setFeedback('correct');
      addScore(10);
      setTimeout(() => {
        generateQuestion(characters);
      }, 2000);
    } else {
      setFeedback('wrong');
      resetStreak();
      setTimeout(() => {
        generateQuestion(characters);
      }, 3000);
    }
  };

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Personagem" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando personagens...</p>
        </div>
      </div>
    );
  }

  if (!currentCharacter) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Personagem" onBackToMenu={onBackToMenu} />
        <div className="error">
          <p>Erro ao carregar o jogo. Tente novamente.</p>
          <button onClick={loadCharacters} className="retry-button">
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <Header gameState={gameState} mode="Adivinhe o Personagem" onBackToMenu={onBackToMenu} />
      <div className="game-content">
        <div className="question-section">
          <h2 className="question-title">Quem é este personagem?</h2>
          <div className="character-image-container">
            <img
              src={currentCharacter.images.jpg.image_url}
              alt="Character"
              className={`character-image ${feedback ? 'revealed' : ''}`}
            />
          </div>
          {currentCharacter.favorites > 0 && (
            <p className="hint">❤️ {currentCharacter.favorites.toLocaleString()} favoritos</p>
          )}
        </div>

        <div className="options-section">
          {options.map((character) => (
            <button
              key={character.mal_id}
              onClick={() => handleAnswer(character)}
              disabled={feedback !== null}
              className={`option-button ${
                selectedAnswer === character.mal_id
                  ? feedback === 'correct'
                    ? 'correct'
                    : 'wrong'
                  : ''
              } ${
                feedback !== null && character.mal_id === currentCharacter.mal_id ? 'correct' : ''
              }`}
            >
              {character.name}
            </button>
          ))}
        </div>

        {feedback && (
          <div className={`feedback ${feedback}`}>
            {feedback === 'correct' ? (
              <>
                <span className="feedback-icon">✓</span>
                <span>Correto! +10 pontos</span>
              </>
            ) : (
              <>
                <span className="feedback-icon">✗</span>
                <span>Errado! A resposta correta é: {currentCharacter.name}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
