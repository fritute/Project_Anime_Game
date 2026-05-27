// Constantes e configurações do jogo

export const GAME_CONFIG = {
  // Pontuação
  POINTS_PER_CORRECT_ANSWER: 10,
  POINTS_PER_CORRECT_STUDIO: 15,
  POINTS_PER_STREAK_BONUS: 5,
  
  // Timing
  FEEDBACK_DURATION_SUCCESS: 2000, // ms
  FEEDBACK_DURATION_ERROR: 3000, // ms
  
  // API
  JIKAN_BASE_URL: 'https://api.jikan.moe/v4',
  RATE_LIMIT_DELAY: 350, // ms entre requisições
  MAX_RETRIES: 3,
  
  // Jogo
  OPTIONS_COUNT: 4,
  INITIAL_ANIME_PAGE_RANGE: 5,
  ITEMS_PER_PAGE: 25,
  
  // Armazenamento
  STORAGE_PREFIX: 'anime-game',
};

export const GAME_MODES = {
  ANIME: 'anime',
  CHARACTER: 'character',
  MANGA: 'manga',
  STUDIO: 'studio',
} as const;

export const GAME_MODE_NAMES = {
  anime: 'Adivinhe o Anime',
  character: 'Adivinhe o Personagem',
  manga: 'Adivinhe o Mangá',
  studio: 'Adivinhe o Estúdio',
} as const;

export const GAME_MODE_ICONS = {
  anime: '🎬',
  character: '👤',
  manga: '📚',
  studio: '🏢',
} as const;

export const DIFFICULTY_LEVELS = {
  EASY: 'easy',
  MEDIUM: 'medium',
  HARD: 'hard',
} as const;

export const ACHIEVEMENTS = [
  {
    id: 'first_win',
    name: 'Primeira Vitória',
    description: 'Acerte sua primeira pergunta',
    icon: '🎯',
    requirement: (stats: any) => stats.totalGames >= 1 && stats.score > 0,
  },
  {
    id: 'streak_5',
    name: 'Em Chamas',
    description: 'Consiga 5 acertos consecutivos',
    icon: '🔥',
    requirement: (stats: any) => stats.bestStreak >= 5,
  },
  {
    id: 'streak_10',
    name: 'Imparável',
    description: 'Consiga 10 acertos consecutivos',
    icon: '⚡',
    requirement: (stats: any) => stats.bestStreak >= 10,
  },
  {
    id: 'streak_20',
    name: 'Lendário',
    description: 'Consiga 20 acertos consecutivos',
    icon: '👑',
    requirement: (stats: any) => stats.bestStreak >= 20,
  },
  {
    id: 'points_100',
    name: 'Centenário',
    description: 'Alcance 100 pontos',
    icon: '💯',
    requirement: (stats: any) => stats.score >= 100,
  },
  {
    id: 'points_500',
    name: 'Mestre',
    description: 'Alcance 500 pontos',
    icon: '🏆',
    requirement: (stats: any) => stats.score >= 500,
  },
  {
    id: 'points_1000',
    name: 'Grande Mestre',
    description: 'Alcance 1000 pontos',
    icon: '🌟',
    requirement: (stats: any) => stats.score >= 1000,
  },
  {
    id: 'games_10',
    name: 'Dedicado',
    description: 'Jogue 10 vezes',
    icon: '🎮',
    requirement: (stats: any) => stats.totalGames >= 10,
  },
  {
    id: 'games_50',
    name: 'Viciado',
    description: 'Jogue 50 vezes',
    icon: '🎪',
    requirement: (stats: any) => stats.totalGames >= 50,
  },
  {
    id: 'games_100',
    name: 'Otaku Supremo',
    description: 'Jogue 100 vezes',
    icon: '🏅',
    requirement: (stats: any) => stats.totalGames >= 100,
  },
];

export const ERROR_MESSAGES = {
  API_ERROR: 'Erro ao conectar com a API. Tente novamente.',
  RATE_LIMIT: 'Muitas requisições. Aguarde um momento.',
  NO_DATA: 'Nenhum dado encontrado. Tente outro modo.',
  NETWORK_ERROR: 'Erro de conexão. Verifique sua internet.',
  GENERIC_ERROR: 'Algo deu errado. Tente novamente.',
};

export const SUCCESS_MESSAGES = [
  'Excelente! 🎉',
  'Perfeito! ⭐',
  'Mandou bem! 👏',
  'Incrível! 🚀',
  'Você é bom nisso! 💪',
  'Continua assim! 🔥',
  'Maravilhoso! ✨',
  'Espetacular! 🌟',
];

export const WRONG_MESSAGES = [
  'Quase lá! Tente novamente.',
  'Ops! Não foi dessa vez.',
  'Não desista! Continue tentando.',
  'Errando se aprende! Vamos lá!',
  'Próxima você acerta! 💪',
  'Todo mundo erra. Tente de novo!',
];
