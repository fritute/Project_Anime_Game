// Tipos para a API Jikan
export interface Anime {
  mal_id: number;
  url: string;
  images: {
    jpg: {
      image_url: string;
      small_image_url: string;
      large_image_url: string;
    };
    webp: {
      image_url: string;
      small_image_url: string;
      large_image_url: string;
    };
  };
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string;
  episodes: number | null;
  status: string;
  score: number;
  scored_by: number;
  rank: number;
  popularity: number;
  synopsis: string | null;
  background: string | null;
  season: string | null;
  year: number | null;
  studios: Studio[];
  genres: Genre[];
}

export interface Manga {
  mal_id: number;
  url: string;
  images: {
    jpg: {
      image_url: string;
      small_image_url: string;
      large_image_url: string;
    };
    webp: {
      image_url: string;
      small_image_url: string;
      large_image_url: string;
    };
  };
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: string;
  chapters: number | null;
  volumes: number | null;
  status: string;
  score: number;
  scored_by: number;
  rank: number;
  popularity: number;
  synopsis: string | null;
  authors: Author[];
  serializations: Serialization[];
  genres: Genre[];
}

export interface Character {
  mal_id: number;
  url: string;
  images: {
    jpg: {
      image_url: string;
    };
    webp: {
      image_url: string;
      small_image_url: string;
    };
  };
  name: string;
  name_kanji: string | null;
  nicknames: string[];
  favorites: number;
  about: string | null;
}

export interface Studio {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface Genre {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface Author {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface Serialization {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

export interface JikanResponse<T> {
  data: T;
}

export interface JikanPaginatedResponse<T> {
  data: T[];
  pagination: {
    last_visible_page: number;
    has_next_page: boolean;
    current_page: number;
    items: {
      count: number;
      total: number;
      per_page: number;
    };
  };
}

export type GameMode = 'anime' | 'character' | 'manga' | 'studio' | 'daily-character' | 'daily-blurred' | 'character-guess-infinite';

export interface CharacterAttributes {
  anime: string;
  animeId: number;
  favoriteRange: string;
  hasKanji: boolean;
  nameLength: string;
}

export interface GuessResult {
  attribute: string;
  value: string;
  status: 'correct' | 'partial' | 'wrong';
}

export interface GameState {
  score: number;
  streak: number;
  bestStreak: number;
  totalGames: number;
}
