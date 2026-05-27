// Utilitários gerais para o jogo

/**
 * Embaralha um array usando o algoritmo Fisher-Yates
 */
export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

/**
 * Seleciona N elementos aleatórios de um array
 */
export function getRandomElements<T>(array: T[], count: number): T[] {
  const shuffled = shuffleArray(array);
  return shuffled.slice(0, count);
}

/**
 * Formata um número com separadores de milhares
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('pt-BR');
}

/**
 * Remove caracteres especiais de uma string para comparação
 */
export function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '');
}

/**
 * Calcula a similaridade entre duas strings (algoritmo de Levenshtein)
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const s1 = normalizeString(str1);
  const s2 = normalizeString(str2);

  const costs: number[] = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }

  const maxLength = Math.max(s1.length, s2.length);
  const similarity = maxLength === 0 ? 1 : 1 - costs[s2.length] / maxLength;
  return similarity;
}

/**
 * Obtém uma cor aleatória do array de cores
 */
export const GAME_COLORS = [
  '#ff6b6b',
  '#4ecdc4',
  '#95e1d3',
  '#f38181',
  '#aa96da',
  '#fcbad3',
  '#ffffd2',
];

export function getRandomColor(): string {
  return GAME_COLORS[Math.floor(Math.random() * GAME_COLORS.length)];
}

/**
 * Debounce função para evitar chamadas excessivas
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Salva dados no localStorage com verificação de erro
 */
export function saveToLocalStorage(key: string, data: any): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Erro ao salvar no localStorage:', error);
    return false;
  }
}

/**
 * Carrega dados do localStorage com verificação de erro
 */
export function loadFromLocalStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Erro ao carregar do localStorage:', error);
    return defaultValue;
  }
}

/**
 * Calcula pontos baseado em tempo de resposta e dificuldade
 */
export function calculatePoints(
  basePoints: number,
  timeSeconds: number,
  difficulty: 'easy' | 'medium' | 'hard' = 'medium'
): number {
  const difficultyMultiplier = {
    easy: 1,
    medium: 1.5,
    hard: 2,
  };

  // Bônus de tempo: quanto mais rápido, mais pontos (máx. 50% bônus)
  const timeBonus = Math.max(0, Math.min(0.5, (10 - timeSeconds) / 20));

  return Math.round(
    basePoints * difficultyMultiplier[difficulty] * (1 + timeBonus)
  );
}

/**
 * Gera um ID único
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
