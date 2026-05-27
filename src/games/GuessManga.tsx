import React, { useState, useEffect } from 'react';
import { Manga } from '../types/anime';
import { getTopManga } from '../services/jikanApi';
import { useGame } from '../hooks/useGame';
import { Header } from '../components/Header';

interface GuessMangaProps {
  onBackToMenu: () => void;
}

export const GuessManga: React.FC<GuessMangaProps> = ({ onBackToMenu }) => {
  const { gameState, addScore, resetStreak } = useGame('manga');
  const [mangas, setMangas] = useState<Manga[]>([]);
  const [currentManga, setCurrentManga] = useState<Manga | null>(null);
  const [options, setOptions] = useState<Manga[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  useEffect(() => {
    loadMangas();
  }, []);

  const loadMangas = async () => {
    try {
      setLoading(true);
      const page = Math.floor(Math.random() * 5) + 1;
      const data = await getTopManga(page);
      setMangas(data);
      generateQuestion(data);
    } catch (error) {
      console.error('Erro ao carregar mangás:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateQuestion = (mangaList: Manga[]) => {
    if (mangaList.length < 4) return;

    const correctManga = mangaList[Math.floor(Math.random() * mangaList.length)];
    setCurrentManga(correctManga);

    const wrongOptions = mangaList
      .filter((manga) => manga.mal_id !== correctManga.mal_id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const allOptions = [correctManga, ...wrongOptions].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    setFeedback(null);
    setSelectedAnswer(null);
  };

  const handleAnswer = (selectedManga: Manga) => {
    if (feedback !== null) return;

    setSelectedAnswer(selectedManga.mal_id);

    if (selectedManga.mal_id === currentManga?.mal_id) {
      setFeedback('correct');
      addScore(10);
      setTimeout(() => {
        generateQuestion(mangas);
      }, 2000);
    } else {
      setFeedback('wrong');
      resetStreak();
      setTimeout(() => {
        generateQuestion(mangas);
      }, 3000);
    }
  };

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Mangá" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando mangás...</p>
        </div>
      </div>
    );
  }

  if (!currentManga) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Adivinhe o Mangá" onBackToMenu={onBackToMenu} />
        <div className="error">
          <p>Erro ao carregar o jogo. Tente novamente.</p>
          <button onClick={loadMangas} className="retry-button">
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <Header gameState={gameState} mode="Adivinhe o Mangá" onBackToMenu={onBackToMenu} />
      <div className="game-content">
        <div className="question-section">
          <h2 className="question-title">Qual é o nome deste mangá?</h2>
          <div className="manga-cover-container">
            <img
              src={currentManga.images.jpg.large_image_url || currentManga.images.jpg.image_url}
              alt="Manga cover"
              className={`manga-cover ${feedback ? 'revealed' : ''}`}
            />
          </div>
          <div className="hints">
            {currentManga.type && <span className="hint-badge">{currentManga.type}</span>}
            {currentManga.status && <span className="hint-badge">{currentManga.status}</span>}
            {currentManga.chapters && (
              <span className="hint-badge">{currentManga.chapters} capítulos</span>
            )}
          </div>
        </div>

        <div className="options-section">
          {options.map((manga) => (
            <button
              key={manga.mal_id}
              onClick={() => handleAnswer(manga)}
              disabled={feedback !== null}
              className={`option-button ${
                selectedAnswer === manga.mal_id
                  ? feedback === 'correct'
                    ? 'correct'
                    : 'wrong'
                  : ''
              } ${feedback !== null && manga.mal_id === currentManga.mal_id ? 'correct' : ''}`}
            >
              {manga.title}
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
                <span>Errado! A resposta correta é: {currentManga.title}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
