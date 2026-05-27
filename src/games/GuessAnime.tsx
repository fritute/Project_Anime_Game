import React, { useState, useEffect } from 'react';
import { Anime } from '../types/anime';
import { getTopAnime } from '../services/jikanApi';
import { useGame } from '../hooks/useGame';
import { Header } from '../components/Header';

interface GuessAnimeProps {
  onBackToMenu: () => void;
}

export const GuessAnime: React.FC<GuessAnimeProps> = ({ onBackToMenu }) => {
  const { gameState, addScore, resetStreak } = useGame('anime');
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [currentAnime, setCurrentAnime] = useState<Anime | null>(null);
  const [options, setOptions] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  useEffect(() => {
    loadAnimes();
  }, []);

  const loadAnimes = async () => {
    try {
      setLoading(true);
      const page = Math.floor(Math.random() * 5) + 1;
      const data = await getTopAnime(page);
      setAnimes(data);
      generateQuestion(data);
    } catch (error) {
      console.error('Erro ao carregar animes:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateQuestion = (animeList: Anime[]) => {
    if (animeList.length < 4) return;

    // Seleciona um anime aleatório
    const correctAnime = animeList[Math.floor(Math.random() * animeList.length)];
    setCurrentAnime(correctAnime);

    // Cria opções de resposta
    const wrongOptions = animeList
      .filter((anime) => anime.mal_id !== correctAnime.mal_id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const allOptions = [correctAnime, ...wrongOptions].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    setFeedback(null);
    setSelectedAnswer(null);
  };

  const handleAnswer = (selectedAnime: Anime) => {
    if (feedback !== null) return; // Já respondeu

    setSelectedAnswer(selectedAnime.mal_id);

    if (selectedAnime.mal_id === currentAnime?.mal_id) {
      setFeedback('correct');
      addScore(10);
      setTimeout(() => {
        generateQuestion(animes);
      }, 2000);
    } else {
      setFeedback('wrong');
      resetStreak();
      setTimeout(() => {
        generateQuestion(animes);
      }, 3000);
    }
  };

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Anime" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando animes...</p>
        </div>
      </div>
    );
  }

  if (!currentAnime) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Anime" onBackToMenu={onBackToMenu} />
        <div className="error">
          <p>Erro ao carregar o jogo. Tente novamente.</p>
          <button onClick={loadAnimes} className="retry-button">
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <Header gameState={gameState} mode="Adivinhe o Anime" onBackToMenu={onBackToMenu} />
      <div className="game-content">
        <div className="question-section">
          <h2 className="question-title">Qual é o nome deste anime?</h2>
          <div className="anime-poster-container">
            <img
              src={currentAnime.images.jpg.large_image_url || currentAnime.images.jpg.image_url}
              alt="Anime poster"
              className={`anime-poster ${feedback ? 'revealed' : ''}`}
            />
          </div>
        </div>

        <div className="options-section">
          {options.map((anime) => (
            <button
              key={anime.mal_id}
              onClick={() => handleAnswer(anime)}
              disabled={feedback !== null}
              className={`option-button ${
                selectedAnswer === anime.mal_id
                  ? feedback === 'correct'
                    ? 'correct'
                    : 'wrong'
                  : ''
              } ${
                feedback !== null && anime.mal_id === currentAnime.mal_id ? 'correct' : ''
              }`}
            >
              {anime.title}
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
                <span>Errado! A resposta correta é: {currentAnime.title}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
