import React, { useState, useEffect } from 'react';
import { Anime } from '../types/anime';
import { getTopAnime } from '../services/jikanApi';
import { Header } from '../components/Header';
import { Autocomplete } from '../components/Autocomplete';
import { useGame } from '../hooks/useGame';
import {
  getDailyIndex,
  getTodayResult,
  saveTodayResult,
  getTimeUntilMidnight,
  getDailyStats,
  updateDailyStats,
} from '../utils/dailyChallenge';

interface DailyBlurredPosterProps {
  onBackToMenu: () => void;
}

export const DailyBlurredPoster: React.FC<DailyBlurredPosterProps> = ({ onBackToMenu }) => {
  const { gameState } = useGame('daily-blurred');
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [dailyAnime, setDailyAnime] = useState<Anime | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState(0);
  const [blurLevel, setBlurLevel] = useState(30);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [todayResult, setTodayResult] = useState<{ correct: boolean; attempts: number } | null>(null);
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    loadDailyChallenge();
    
    const timer = setInterval(() => {
      setCountdown(getTimeUntilMidnight());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const loadDailyChallenge = async () => {
    try {
      setLoading(true);
      
      const result = getTodayResult('daily-blurred');
      if (result) {
        setTodayResult(result);
        setGameOver(true);
        setWon(result.correct);
        setAttempts(result.attempts);
        setBlurLevel(0);
      }
      
      // Carrega top animes populares
      const page1 = await getTopAnime(1);
      const page2 = await getTopAnime(2);
      const page3 = await getTopAnime(3);
      const page4 = await getTopAnime(4);
      const allAnimes = [...page1, ...page2, ...page3, ...page4];
      
      setAnimes(allAnimes);
      
      const dailyIndex = getDailyIndex(allAnimes.length);
      const anime = allAnimes[dailyIndex];
      setDailyAnime(anime);
    } catch (error) {
      console.error('Erro ao carregar desafio diário:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGuess = (option: { id: number; name: string; imageUrl: string }) => {
    if (gameOver) return;
    
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    
    if (option.id === dailyAnime?.mal_id) {
      setWon(true);
      setGameOver(true);
      setBlurLevel(0);
      saveTodayResult('daily-blurred', true, newAttempts);
      updateDailyStats('daily-blurred', true);
    } else {
      // Reduz o blur a cada tentativa errada
      const newBlur = Math.max(0, blurLevel - 6);
      setBlurLevel(newBlur);
      
      if (newAttempts >= 5) {
        setGameOver(true);
        setBlurLevel(0);
        saveTodayResult('daily-blurred', false, newAttempts);
        updateDailyStats('daily-blurred', false);
      }
    }
  };

  const autocompleteOptions = animes.map((anime) => ({
    id: anime.mal_id,
    name: anime.title,
    imageUrl: anime.images.jpg.image_url,
  }));

  const stats = getDailyStats('daily-blurred');

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Desafio Diário - Poster Borrado" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando desafio do dia...</p>
        </div>
      </div>
    );
  }

  if (!dailyAnime) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Desafio Diário - Poster Borrado" onBackToMenu={onBackToMenu} />
        <div className="error">
          <p>Erro ao carregar o desafio. Tente novamente.</p>
          <button onClick={loadDailyChallenge} className="retry-button">
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="game-container">
      <Header gameState={gameState} mode="Desafio Diário - Poster Borrado" onBackToMenu={onBackToMenu} />
      
      <div className="daily-challenge-header">
        <div className="daily-info">
          <h2>Desafio Diário - Poster Borrado</h2>
          <p>A imagem fica mais clara a cada erro</p>
          <div className="countdown">
            Próximo desafio em: {String(countdown.hours).padStart(2, '0')}:
            {String(countdown.minutes).padStart(2, '0')}:
            {String(countdown.seconds).padStart(2, '0')}
          </div>
        </div>
        <div className="daily-stats">
          <div className="stat-card">
            <span className="stat-label">Sequência</span>
            <span className="stat-value golden-accent">{stats.streak}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Melhor Sequência</span>
            <span className="stat-value golden-accent">{stats.bestStreak}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Taxa de Acerto</span>
            <span className="stat-value golden-accent">
              {stats.totalPlayed > 0 
                ? Math.round((stats.totalCorrect / stats.totalPlayed) * 100) 
                : 0}%
            </span>
          </div>
        </div>
      </div>

      {todayResult ? (
        <div className="daily-completed">
          <div className={`result-card ${todayResult.correct ? 'won' : 'lost'}`}>
            {todayResult.correct ? (
              <>
                <h2>Incrível!</h2>
                <p>Você acertou em {todayResult.attempts} tentativa(s)!</p>
                <div className="anime-reveal">
                  <img 
                    src={dailyAnime.images.jpg.large_image_url || dailyAnime.images.jpg.image_url} 
                    alt={dailyAnime.title}
                  />
                  <h3>{dailyAnime.title}</h3>
                </div>
              </>
            ) : (
              <>
                <h2>Não foi dessa vez!</h2>
                <p>A resposta era:</p>
                <div className="anime-reveal">
                  <img 
                    src={dailyAnime.images.jpg.large_image_url || dailyAnime.images.jpg.image_url} 
                    alt={dailyAnime.title}
                  />
                  <h3>{dailyAnime.title}</h3>
                </div>
              </>
            )}
            <p className="next-challenge">Volte amanhã para um novo desafio!</p>
          </div>
        </div>
      ) : (
        <div className="game-content">
          <div className="question-section">
            <h2 className="question-title">Qual é este anime?</h2>
            <div className="blurred-poster-container">
              <img
                src={dailyAnime.images.jpg.large_image_url || dailyAnime.images.jpg.image_url}
                alt="Anime poster"
                className="blurred-poster"
                style={{ filter: `blur(${blurLevel}px)` }}
              />
              <div className="blur-indicator">
                <span>Nível de blur: {blurLevel}px</span>
              </div>
            </div>
            
            <div className="attempts-display">
              <p>Tentativas restantes: {5 - attempts}/5</p>
              <div className="attempts-dots">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className={`dot ${i < attempts ? 'used' : ''}`}>
                    {i < attempts ? '✕' : '○'}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {!gameOver && (
            <div className="autocomplete-section">
              <h3>Digite o nome do anime:</h3>
              <Autocomplete
                options={autocompleteOptions}
                onSelect={handleGuess}
                placeholder="Digite para buscar..."
                disabled={gameOver}
              />
            </div>
          )}

          {gameOver && !won && (
            <div className="game-over">
              <h3>Você perdeu!</h3>
              <p>A resposta era: <strong>{dailyAnime.title}</strong></p>
              <p className="next-challenge">Volte amanhã para tentar novamente!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
