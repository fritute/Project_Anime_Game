import React, { useState, useEffect } from 'react';
import { Character, GuessResult } from '../types/anime';
import { getTopCharacters } from '../services/jikanApi';
import { Header } from '../components/Header';
import { Autocomplete } from '../components/Autocomplete';
import { useGame } from '../hooks/useGame';
import { compareCharacters } from '../utils/characterAttributes';
import {
  getDailyIndex,
  getTodayResult,
  saveTodayResult,
  getTimeUntilMidnight,
  getDailyStats,
  updateDailyStats,
} from '../utils/dailyChallenge';

interface CharacterGuessDailyProps {
  onBackToMenu: () => void;
}

export const CharacterGuessDaily: React.FC<CharacterGuessDailyProps> = ({ onBackToMenu }) => {
  const { gameState } = useGame('character-guess-daily');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [targetCharacter, setTargetCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(true);
  const [guesses, setGuesses] = useState<Array<{ character: Character; results: GuessResult[] }>>([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [todayResult, setTodayResult] = useState<{ correct: boolean; attempts: number } | null>(null);
  const [countdown, setCountdown] = useState({ hours: 0, minutes: 0, seconds: 0 });

  const MAX_ATTEMPTS = 6;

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
      
      const result = getTodayResult('character-guess-daily');
      if (result) {
        setTodayResult(result);
        setGameOver(true);
        setWon(result.correct);
      }
      
      // Carrega top 100 personagens
      const page1 = await getTopCharacters(1);
      const page2 = await getTopCharacters(2);
      const page3 = await getTopCharacters(3);
      const page4 = await getTopCharacters(4);
      const allCharacters = [...page1, ...page2, ...page3, ...page4];
      
      setCharacters(allCharacters);
      
      const dailyIndex = getDailyIndex(allCharacters.length);
      const character = allCharacters[dailyIndex];
      setTargetCharacter(character);
    } catch (error) {
      console.error('Erro ao carregar desafio diário:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGuess = (option: { id: number; name: string; imageUrl: string }) => {
    if (gameOver || !targetCharacter) return;
    
    const guessedCharacter = characters.find((c) => c.mal_id === option.id);
    if (!guessedCharacter) return;
    
    const results = compareCharacters(guessedCharacter, targetCharacter);
    const newGuesses = [...guesses, { character: guessedCharacter, results }];
    setGuesses(newGuesses);
    
    if (guessedCharacter.mal_id === targetCharacter.mal_id) {
      setWon(true);
      setGameOver(true);
      saveTodayResult('character-guess-daily', true, newGuesses.length);
      updateDailyStats('character-guess-daily', true);
    } else if (newGuesses.length >= MAX_ATTEMPTS) {
      setGameOver(true);
      saveTodayResult('character-guess-daily', false, newGuesses.length);
      updateDailyStats('character-guess-daily', false);
    }
  };

  const autocompleteOptions = characters.map((char) => ({
    id: char.mal_id,
    name: char.name,
    imageUrl: char.images.jpg.image_url,
  }));

  const stats = getDailyStats('character-guess-daily');

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Desafio Diário - Adivinhe por Atributos" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando desafio do dia...</p>
        </div>
      </div>
    );
  }

  if (!targetCharacter) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Desafio Diário - Adivinhe por Atributos" onBackToMenu={onBackToMenu} />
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
      <div className="daily-header-simple">
        <button className="back-button-simple" onClick={onBackToMenu}>
          ← Voltar
        </button>
        <div className="daily-title-section">
          <h1>Desafio Diário - Adivinhe por Atributos</h1>
          <p>Descubra o personagem analisando os atributos</p>
        </div>
        <div className="countdown-simple">
          Próximo em: {String(countdown.hours).padStart(2, '0')}:
          {String(countdown.minutes).padStart(2, '0')}:
          {String(countdown.seconds).padStart(2, '0')}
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
                  <img src={targetCharacter.images.jpg.image_url} alt={targetCharacter.name} />
                  <h3>{targetCharacter.name}</h3>
                  {targetCharacter.anime && <p className="character-anime">{targetCharacter.anime.title}</p>}
                </div>
              </>
            ) : (
              <>
                <h2>Não foi dessa vez!</h2>
                <p>A resposta era:</p>
                <div className="character-reveal">
                  <img src={targetCharacter.images.jpg.image_url} alt={targetCharacter.name} />
                  <h3>{targetCharacter.name}</h3>
                  {targetCharacter.anime && <p className="character-anime">{targetCharacter.anime.title}</p>}
                </div>
              </>
            )}
            <div className="stats-summary">
              <div className="stat-item">
                <span className="stat-label">Taxa de Acerto</span>
                <span className="stat-value golden-accent">
                  {stats.totalPlayed > 0 
                    ? Math.round((stats.totalCorrect / stats.totalPlayed) * 100) 
                    : 0}%
                </span>
              </div>
            </div>
            <p className="next-challenge">Volte amanhã para um novo desafio!</p>
          </div>
        </div>
      ) : (
        <div className="character-guess-content">
          <div className="guess-info">
            <p className="attempts-remaining">
              Tentativas restantes: <strong>{MAX_ATTEMPTS - guesses.length}/{MAX_ATTEMPTS}</strong>
            </p>
            <p className="guess-hint">Digite o nome de um personagem para fazer sua tentativa</p>
          </div>

          {guesses.length > 0 && (
            <div className="guesses-history">
              <h3>Suas tentativas:</h3>
              {guesses.map((guess, index) => (
                <div key={index} className="guess-row">
                  <div className="guess-character-info">
                    <img 
                      src={guess.character.images.jpg.image_url} 
                      alt={guess.character.name}
                      className="guess-character-image"
                    />
                    <span className="guess-character-name">{guess.character.name}</span>
                  </div>
                  <div className="guess-attributes">
                    {guess.results.map((result, i) => (
                      <div 
                        key={i} 
                        className={`attribute-box ${result.status}`}
                        title={result.attribute}
                      >
                        <div className="attribute-label">{result.attribute}</div>
                        <div className="attribute-value">{result.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {!gameOver && (
            <div className="autocomplete-section">
              <Autocomplete
                options={autocompleteOptions}
                onSelect={handleGuess}
                placeholder="Digite o nome do personagem..."
                disabled={gameOver}
              />
            </div>
          )}

          {gameOver && !won && (
            <div className="game-over">
              <h3>Você perdeu!</h3>
              <p>O personagem era: <strong>{targetCharacter.name}</strong></p>
              {targetCharacter.anime && <p className="character-anime">{targetCharacter.anime.title}</p>}
              <p className="next-challenge">Volte amanhã para tentar novamente!</p>
            </div>
          )}

          <div className="legend">
            <h4>Legenda:</h4>
            <div className="legend-items">
              <div className="legend-item">
                <div className="legend-box correct"></div>
                <span>Verde = Correto</span>
              </div>
              <div className="legend-item">
                <div className="legend-box wrong"></div>
                <span>Vermelho = Errado</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
