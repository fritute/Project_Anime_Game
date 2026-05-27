import React, { useState } from 'react';
import { Character, GuessResult } from '../types/anime';
import { getAnimeCharacters } from '../services/jikanApi';
import { Header } from '../components/Header';
import { Autocomplete } from '../components/Autocomplete';
import { useGame } from '../hooks/useGame';
import { compareCharacters, POPULAR_ANIMES } from '../utils/characterAttributes';

interface CharacterGuessInfiniteProps {
  onBackToMenu: () => void;
}

export const CharacterGuessInfinite: React.FC<CharacterGuessInfiniteProps> = ({ onBackToMenu }) => {
  const { gameState, addScore, resetGame } = useGame('character-guess-infinite');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [targetCharacter, setTargetCharacter] = useState<Character | null>(null);
  const [loading, setLoading] = useState(false);
  const [guesses, setGuesses] = useState<Array<{ character: Character; results: GuessResult[] }>>([]);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState<string | null>(null);
  const [selectedAnimeId, setSelectedAnimeId] = useState<number | null>(null);
  const [showAnimeSelection, setShowAnimeSelection] = useState(true);

  const MAX_ATTEMPTS = 6;

  const startGame = async (animeId: number) => {
    const anime = POPULAR_ANIMES.find(a => a.id === animeId);
    if (!anime) return;

    try {
      setLoading(true);
      const animeCharacters = await getAnimeCharacters(animeId);
      
      if (animeCharacters.length === 0) {
        alert('Nenhum personagem encontrado para este anime.');
        setLoading(false);
        return;
      }

      setSelectedAnime(anime.name);
      setSelectedAnimeId(animeId);
      setCharacters(animeCharacters);
      const randomIndex = Math.floor(Math.random() * animeCharacters.length);
      setTargetCharacter(animeCharacters[randomIndex]);
      setShowAnimeSelection(false);
      setGuesses([]);
      setGameOver(false);
      setWon(false);
    } catch (error) {
      console.error('Erro ao carregar personagens:', error);
      alert('Erro ao carregar personagens. Tente novamente.');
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
      addScore(10);
    } else if (newGuesses.length >= MAX_ATTEMPTS) {
      setGameOver(true);
    }
  };

  const handleReset = () => {
    if (characters.length === 0) return;
    
    const randomIndex = Math.floor(Math.random() * characters.length);
    setTargetCharacter(characters[randomIndex]);
    setGuesses([]);
    setGameOver(false);
    setWon(false);
  };

  const handleBackToAnimeSelection = () => {
    setShowAnimeSelection(true);
    setSelectedAnime(null);
    setTargetCharacter(null);
    setGuesses([]);
    setGameOver(false);
    setWon(false);
  };

  const autocompleteOptions = characters.map((char) => ({
    id: char.mal_id,
    name: char.name,
    imageUrl: char.images.jpg.image_url,
  }));

  if (showAnimeSelection) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Modo Infinito - Adivinhe por Atributos" onBackToMenu={onBackToMenu} />
        
        <div className="anime-selection-container">
          <h2 className="selection-title">Escolha um anime:</h2>
          <p className="selection-subtitle">Selecione de qual anime você quer adivinhar personagens</p>
          
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Carregando personagens...</p>
            </div>
          ) : (
            <div className="anime-grid">
              {POPULAR_ANIMES.map((anime) => (
                <button
                  key={anime.id}
                  onClick={() => startGame(anime.id)}
                  className="anime-selection-card"
                >
                  <h3>{anime.name}</h3>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="game-container">
        <Header gameState={gameState} mode="Modo Infinito - Adivinhe por Atributos" onBackToMenu={onBackToMenu} />
        <div className="loading">
          <div className="spinner"></div>
          <p>Carregando personagens...</p>
        </div>
      </div>
    );
  }

  if (!targetCharacter) {
    return null; // Estado inicial antes de selecionar anime
  }

  return (
    <div className="game-container">
      <Header gameState={gameState} mode={`Modo Infinito - ${selectedAnime}`} onBackToMenu={handleBackToAnimeSelection} />

      {gameOver ? (
        <div className="game-result">
          <div className={`result-card ${won ? 'won' : 'lost'}`}>
            {won ? (
              <>
                <h2>Parabéns!</h2>
                <p>Você acertou em {guesses.length} tentativa(s)!</p>
                <div className="character-reveal">
                  <img src={targetCharacter.images.jpg.image_url} alt={targetCharacter.name} />
                  <h3>{targetCharacter.name}</h3>
                  {targetCharacter.anime && <p className="character-anime">{targetCharacter.anime.title}</p>}
                </div>
              </>
            ) : (
              <>
                <h2>Não foi dessa vez!</h2>
                <p>O personagem era:</p>
                <div className="character-reveal">
                  <img src={targetCharacter.images.jpg.image_url} alt={targetCharacter.name} />
                  <h3>{targetCharacter.name}</h3>
                  {targetCharacter.anime && <p className="character-anime">{targetCharacter.anime.title}</p>}
                </div>
              </>
            )}
            <div className="result-actions">
              <button onClick={handleReset} className="play-again-button">
                Jogar Novamente
              </button>
              <button onClick={handleBackToAnimeSelection} className="change-anime-button">
                Mudar Anime
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="character-guess-content">
          <div className="guess-info">
            <p className="attempts-remaining">
              Tentativas restantes: <strong>{MAX_ATTEMPTS - guesses.length}/{MAX_ATTEMPTS}</strong>
            </p>
            <p className="guess-hint">Digite o nome de um personagem de {selectedAnime}</p>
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

          <div className="autocomplete-section">
            <Autocomplete
              options={autocompleteOptions}
              onSelect={handleGuess}
              placeholder="Digite o nome do personagem..."
              disabled={gameOver}
            />
          </div>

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
