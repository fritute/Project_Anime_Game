import { Character, CharacterAttributes, GuessResult } from '../types/anime';

/**
 * Extrai atributos de um personagem para comparação
 */
export function extractCharacterAttributes(character: Character): CharacterAttributes {
  const favorites = character.favorites;
  
  let favoriteRange = 'Menos de 1.000';
  if (favorites >= 10000) favoriteRange = 'Mais de 10.000';
  else if (favorites >= 5000) favoriteRange = '5.000 - 10.000';
  else if (favorites >= 1000) favoriteRange = '1.000 - 5.000';
  
  const nameLength = character.name.length <= 10 ? 'Curto (≤10)' : 'Longo (>10)';
  
  return {
    anime: character.anime?.title || 'Desconhecido',
    animeId: character.anime?.mal_id || 0,
    favoriteRange,
    hasKanji: !!character.name_kanji,
    nameLength,
  };
}

/**
 * Compara dois personagens e retorna resultados com cores
 */
export function compareCharacters(
  guess: Character,
  target: Character
): GuessResult[] {
  const guessAttrs = extractCharacterAttributes(guess);
  const targetAttrs = extractCharacterAttributes(target);
  
  const results: GuessResult[] = [];
  
  // Anime de origem
  let animeStatus: 'correct' | 'partial' | 'wrong' = 'wrong';
  if (guessAttrs.animeId === targetAttrs.animeId) {
    animeStatus = 'correct';
  }
  results.push({
    attribute: 'Anime',
    value: guessAttrs.anime,
    status: animeStatus,
  });
  
  // Faixa de favoritos
  let favoriteStatus: 'correct' | 'partial' | 'wrong' = 'wrong';
  if (guessAttrs.favoriteRange === targetAttrs.favoriteRange) {
    favoriteStatus = 'correct';
  }
  results.push({
    attribute: 'Popularidade',
    value: guessAttrs.favoriteRange,
    status: favoriteStatus,
  });
  
  // Nome em Kanji
  let kanjiStatus: 'correct' | 'partial' | 'wrong' = 'wrong';
  if (guessAttrs.hasKanji === targetAttrs.hasKanji) {
    kanjiStatus = 'correct';
  }
  results.push({
    attribute: 'Nome Japonês',
    value: guessAttrs.hasKanji ? 'Sim' : 'Não',
    status: kanjiStatus,
  });
  
  // Tamanho do nome
  let nameLengthStatus: 'correct' | 'partial' | 'wrong' = 'wrong';
  if (guessAttrs.nameLength === targetAttrs.nameLength) {
    nameLengthStatus = 'correct';
  }
  results.push({
    attribute: 'Tamanho do Nome',
    value: guessAttrs.nameLength,
    status: nameLengthStatus,
  });
  
  return results;
}

/**
 * Filtra personagens por anime específico
 */
export function filterCharactersByAnime(
  characters: Character[],
  animeTitle: string
): Character[] {
  return characters.filter(
    (char) => char.anime?.title.toLowerCase().includes(animeTitle.toLowerCase())
  );
}

/**
 * Lista de animes populares para filtro
 */
export const POPULAR_ANIMES = [
  { id: 20, name: 'Naruto', searchTerm: 'naruto' },
  { id: 21, name: 'One Piece', searchTerm: 'one piece' },
  { id: 813, name: 'Dragon Ball Z', searchTerm: 'dragon ball' },
  { id: 16498, name: 'Attack on Titan', searchTerm: 'shingeki' },
  { id: 31964, name: 'My Hero Academia', searchTerm: 'boku no hero' },
  { id: 38000, name: 'Demon Slayer', searchTerm: 'kimetsu' },
  { id: 269, name: 'Bleach', searchTerm: 'bleach' },
  { id: 11061, name: 'Hunter x Hunter', searchTerm: 'hunter x hunter' },
  { id: 40748, name: 'Jujutsu Kaisen', searchTerm: 'jujutsu' },
  { id: 22319, name: 'Tokyo Ghoul', searchTerm: 'tokyo ghoul' },
];
