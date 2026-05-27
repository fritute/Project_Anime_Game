import React, { useState, useEffect } from 'react';
import { Anime, Studio } from '../types/anime';
import { getTopAnime } from '../services/jikanApi';
import { useGame } from '../hooks/useGame';
import { Header } from '../components/Header';

interface GuessStudioProps {
  onBackToMenu: () => void;
}

export const GuessStudio: React.FC<GuessStudioProps> = ({ onBackToMenu }) => {
  const { gameState, addScore, resetStreak } = useGame('studio');
  const [currentAnime, setCurrentAnime] = useState<Anime | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [correctStudio, setCorrectStudio] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  useEffect(() => {
    loadAnime();
  }, []);

  const loadAnime = async () => {
    try {
      setLoading(true);
      let foundValidAnime = false;
      let attempts = 0;
      
      while (!foundValidAnime && attempts < 10) {
        const page = Math.floor(Math.random() * 5) + 1;
        const animes = await getTopAnime(page);
        
        // Filtra animes que têm estúdios
        const animesWithStudios = animes.filter(
          (anime) => anime.studios && anime.studios.length > 0
        );
        
        if (animesWithStudios.length > 0) {
          const randomAnime = animesWithStudios[Math.floor(Math.random() * animesWithStudios.length)];
          
          // Coleta todos os estúdios únicos de todos os animes
          const allStudios = new Set<string>();
          animes.forEach((anime) => {
            anime.studios?.forEach((studio) => {
              allStudios.add(studio.name);
            });
          });
          
          const studiosArray = Array.from(allStudios);
          
          if (studiosArray.length >= 4) {
            generateQuestion(randomAnime, studiosArray);
            foundValidAnime = true;
          }
        }
        
        attempts++;
      }
      
      if (!foundValidAnime) {
        console.error('Não foi possível encontrar animes válidos com estúdios');
      }
    } catch (error) {
      console.error('Erro ao carregar anime:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateQuestion = (anime: Anime, allStudios: string[]) => {
    setCurrentAnime(anime);
    
    const correctStudioName = anime.studios[0].name;
    setCorrectStudio(correctStudioName);

    // Seleciona 3 estúdios errados
    const wrongStudios = allStudios
      .filter((studio) => studio !== correctStudioName)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    // Embaralha as opções
    const allOptions = [correctStudioName, ...wrongStudios].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    setFeedback(null);
    setSelectedAnswer(null);
  };

  const handleAnswer = (selectedStudio: string) => {
    if (feedback !== null) return;

    setSelectedAnswer(selectedStudio);

    if (selectedStudio === correctStudio) {
      setFeedback('correct');
      addScore(15); // Mais difícil, mais pontos
      setTimeout(() => {
        loadAnime();
      }, 2000);
    } else {
      setFeedback('wrong');
      resetStreak();
      setTimeout(() => {
        loadAnime();
      }, 3000);
    }
  };

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Estúdio" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando anime...</p>
        </div>
      </div>
    );
  }

  if (!currentAnime) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Estúdio" onBackToMenu={onBackToMenu} />
        <div className="error">
          <p>Erro ao carregar o jogo. Tente novamente.</p>
          <button onClick={loadAnime} className="retry-button">
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <Header gameState={gameState} mode="Adivinhe o Estúdio" onBackToMenu={onBackToMenu} />
      <div className="game-content">
        <div className="question-section">
          <h2 className="question-title">Qual estúdio produziu este anime?</h2>
          <div className="anime-info-container">
            <img
              src={currentAnime.images.jpg.large_image_url || currentAnime.images.jpg.image_url}
              alt="Anime poster"
              className="anime-poster-small"
            />
            <div className="anime-details">
              <h3 className="anime-title-display">{currentAnime.title}</h3>
              {currentAnime.year && <p className="anime-year">Ano: {currentAnime.year}</p>}
              {currentAnime.type && <p className="anime-type">Tipo: {currentAnime.type}</p>}
            </div>
          </div>
        </div>

        <div className="options-section">
          {options.map((studio) => (
            <button
              key={studio}
              onClick={() => handleAnswer(studio)}
              disabled={feedback !== null}
              className={`option-button ${
                selectedAnswer === studio
                  ? feedback === 'correct'
                    ? 'correct'
                    : 'wrong'
                  : ''
              } ${feedback !== null && studio === correctStudio ? 'correct' : ''}`}
            >
              {studio}
            </button>
          ))}
        </div>

        {feedback && (
          <div className={`feedback ${feedback}`}>
            {feedback === 'correct' ? (
              <>
                <span className="feedback-icon">✓</span>
                <span>Correto! +15 pontos</span>
              </>
            ) : (
              <>
                <span className="feedback-icon">✗</span>
                <span>Errado! O estúdio correto é: {correctStudio}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
