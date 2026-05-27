// Utilitários para desafios diários

/**
 * Obtém a data atual sem hora (apenas dia/mês/ano)
 */
export function getCurrentDateString(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

/**
 * Gera um seed baseado na data atual para garantir que todos vejam o mesmo desafio
 */
export function getDailySeed(): number {
  const dateStr = getCurrentDateString();
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * Seleciona um índice baseado no seed diário
 */
export function getDailyIndex(arrayLength: number): number {
  const seed = getDailySeed();
  return seed % arrayLength;
}

/**
 * Verifica se o usuário já jogou hoje
 */
export function hasPlayedToday(gameMode: string): boolean {
  const lastPlayed = localStorage.getItem(`daily-${gameMode}-last-played`);
  return lastPlayed === getCurrentDateString();
}

/**
 * Marca que o usuário jogou hoje
 */
export function markAsPlayedToday(gameMode: string): void {
  localStorage.setItem(`daily-${gameMode}-last-played`, getCurrentDateString());
}

/**
 * Obtém o resultado de hoje se já foi jogado
 */
export function getTodayResult(gameMode: string): { correct: boolean; attempts: number } | null {
  const result = localStorage.getItem(`daily-${gameMode}-result`);
  const lastPlayed = localStorage.getItem(`daily-${gameMode}-last-played`);
  
  if (lastPlayed === getCurrentDateString() && result) {
    return JSON.parse(result);
  }
  
  return null;
}

/**
 * Salva o resultado de hoje
 */
export function saveTodayResult(gameMode: string, correct: boolean, attempts: number): void {
  const result = { correct, attempts };
  localStorage.setItem(`daily-${gameMode}-result`, JSON.stringify(result));
  markAsPlayedToday(gameMode);
}

/**
 * Calcula tempo restante até a meia-noite
 */
export function getTimeUntilMidnight(): { hours: number; minutes: number; seconds: number } {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  
  const diff = midnight.getTime() - now.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);
  
  return { hours, minutes, seconds };
}

/**
 * Obtém estatísticas gerais do modo diário
 */
export function getDailyStats(gameMode: string): {
  streak: number;
  bestStreak: number;
  totalPlayed: number;
  totalCorrect: number;
} {
  const saved = localStorage.getItem(`daily-${gameMode}-stats`);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    streak: 0,
    bestStreak: 0,
    totalPlayed: 0,
    totalCorrect: 0,
  };
}

/**
 * Atualiza estatísticas do modo diário
 */
export function updateDailyStats(gameMode: string, won: boolean): void {
  const stats = getDailyStats(gameMode);
  
  stats.totalPlayed++;
  if (won) {
    stats.totalCorrect++;
    stats.streak++;
    stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
  } else {
    stats.streak = 0;
  }
  
  localStorage.setItem(`daily-${gameMode}-stats`, JSON.stringify(stats));
}
