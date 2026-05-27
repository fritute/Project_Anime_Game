import React, { useState, useEffect } from 'react';
import { Character } from '../types/anime';
import { getTopCharacters } from '../services/jikanApi';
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

interface DailyCharacterGuessProps {
  onBackToMenu: () => void;
}

export const DailyCharacterGuess: React.FC<DailyCharacterGuessProps> = ({ onBackToMenu }) => {
  const { gameState } = useGame('daily-character');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [dailyCharacter, setDailyCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [todayResult, setTodayResult] = useState<{ correct: boolean; attempts: number } | null>(null);
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    loadDailyChallenge();
    
    // Atualiza countdown a cada segundo
    const timer = setInterval(() => {
      setCountdown(getTimeUntilMidnight());
    }, 1000);
    
    return () => clearInterval(timer);
  }, []);

  const loadDailyChallenge = async () => {
    try {
      setLoading(true);
      
      // Verifica se já jogou hoje
      const result = getTodayResult('daily-character');
      if (result) {
        setTodayResult(result);
        setGameOver(true);
        setWon(result.correct);
        setAttempts(result.attempts);
      }
      
      // Carrega top 100 personagens mais populares
      const page1 = await getTopCharacters(1);
      const page2 = await getTopCharacters(2);
      const page3 = await getTopCharacters(3);
      const page4 = await getTopCharacters(4);
      const allCharacters = [...page1, ...page2, ...page3, ...page4];
      
      setCharacters(allCharacters);
      
      // Seleciona personagem do dia baseado na data
      const dailyIndex = getDailyIndex(allCharacters.length);
      const character = allCharacters[dailyIndex];
      setDailyCharacter(character);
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
    
    if (option.id === dailyCharacter?.mal_id) {
      setWon(true);
      setGameOver(true);
      saveTodayResult('daily-character', true, newAttempts);
      updateDailyStats('daily-character', true);
    } else if (newAttempts >= 3) {
      setGameOver(true);
      saveTodayResult('daily-character', false, newAttempts);
      updateDailyStats('daily-character', false);
    }
  };

  const getHints = () => {
    if (!dailyCharacter) return [];
    
    const hints = [];
    
    // Primeira tentativa: favoritos
    if (attempts >= 1) {
      hints.push(`${dailyCharacter.favorites.toLocaleString()} favoritos`);
    }
    
    // Segunda tentativa: nome em kanji (se existir)
    if (attempts >= 2 && dailyCharacter.name_kanji) {
      hints.push(`Nome em japonês: ${dailyCharacter.name_kanji}`);
    }
    
    return hints;
  };

  const autocompleteOptions = characters.map((char) => ({
    id: char.mal_id,
    name: char.name,
    imageUrl: char.images.jpg.image_url,
  }));

  const stats = getDailyStats('daily-character');

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Desafio Diário - Personagem" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando desafio do dia...</p>
        </div>
      </div>
    );
  }

  if (!dailyCharacter) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Desafio Diário - Personagem" onBackToMenu={onBackToMenu} />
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
      <Header gameState={gameState} mode="Desafio Diário - Personagem" onBackToMenu={onBackToMenu} />
      
      <div className="daily-challenge-header">
        <div className="daily-info">
          <h2>Desafio Diário - Personagem</h2>
          <p>Um novo desafio a cada 24 horas</p>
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
                <h2>Parabéns!</h2>
                <p>Você acertou em {todayResult.attempts} tentativa(s)!</p>
                <div className="character-reveal">
                  <img src={dailyCharacter.images.jpg.image_url} alt={dailyCharacter.name} />
                  <h3>{dailyCharacter.name}</h3>
                </div>
              </>
            ) : (
              <>
                <h2>Não foi dessa vez!</h2>
                <p>A resposta era:</p>
                <div className="character-reveal">
                  <img src={dailyCharacter.images.jpg.image_url} alt={dailyCharacter.name} />
                  <h3>{dailyCharacter.name}</h3>
                </div>
              </>
            )}
            <p className="next-challenge">Volte amanhã para um novo desafio!</p>
          </div>
        </div>
      ) : (
        <div className="game-content">
          <div className="question-section">
            <h2 className="question-title">Quem é este personagem?</h2>
            <div className="character-image-container">
              <img
                src={dailyCharacter.images.jpg.image_url}
                alt="Character"
                className="character-image"
              />
            </div>
            
            <div className="attempts-display">
              <p>Tentativas restantes: {3 - attempts}/3</p>
              <div className="attempts-dots">
                {[...Array(3)].map((_, i) => (
                  <span key={i} className={`dot ${i < attempts ? 'used' : ''}`}>
                    {i < attempts ? '✕' : '○'}
                  </span>
                ))}
              </div>
            </div>
            
            {getHints().length > 0 && (
              <div className="hints-section">
                <h3>Dicas disponíveis:</h3>
                {getHints().map((hint, index) => (
                  <div key={index} className="hint-item">
                    {hint}
                  </div>
                ))}
              </div>
            )}
          </div>

          {!gameOver && (
            <div className="autocomplete-section">
              <h3>Digite o nome do personagem:</h3>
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
              <p>A resposta era: <strong>{dailyCharacter.name}</strong></p>
              <p className="next-challenge">Volte amanhã para tentar novamente!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
