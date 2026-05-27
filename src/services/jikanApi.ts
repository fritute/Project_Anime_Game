import {
  Anime,
  Manga,
  Character,
  JikanPaginatedResponse,
  JikanResponse,
} from '../types/anime';

const BASE_URL = 'https://api.jikan.moe/v4';

// Função auxiliar para fazer requisições com rate limiting
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 350; // 350ms entre requisições (aproximadamente 3 por segundo)

async function fetchWithRateLimit(url: string): Promise<Response> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await delay(MIN_REQUEST_INTERVAL - timeSinceLastRequest);
  }
  
  lastRequestTime = Date.now();
  const response = await fetch(url);
  
  if (!response.ok) {
    if (response.status === 429) {
      // Rate limited - espera mais tempo
      await delay(1000);
      return fetchWithRateLimit(url);
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response;
}

// Buscar animes populares/top
export async function getTopAnime(page: number = 1): Promise<Anime[]> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/top/anime?page=${page}&limit=25`);
    const data: JikanPaginatedResponse<Anime> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar animes:', error);
    throw error;
  }
}

// Buscar anime aleatório
export async function getRandomAnime(): Promise<Anime> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/random/anime`);
    const data: JikanResponse<Anime> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar anime aleatório:', error);
    throw error;
  }
}

// Buscar mangas populares/top
export async function getTopManga(page: number = 1): Promise<Manga[]> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/top/manga?page=${page}&limit=25`);
    const data: JikanPaginatedResponse<Manga> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar mangás:', error);
    throw error;
  }
}

// Buscar manga aleatório
export async function getRandomManga(): Promise<Manga> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/random/manga`);
    const data: JikanResponse<Manga> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar manga aleatório:', error);
    throw error;
  }
}

// Buscar personagem aleatório
export async function getRandomCharacter(): Promise<Character> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/random/characters`);
    const data: JikanResponse<Character> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar personagem aleatório:', error);
    throw error;
  }
}

// Buscar personagens populares
export async function getTopCharacters(page: number = 1): Promise<Character[]> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/top/characters?page=${page}&limit=25`);
    const data: JikanPaginatedResponse<Character> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar personagens:', error);
    throw error;
  }
}

// Buscar anime por ID
export async function getAnimeById(id: number): Promise<Anime> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/anime/${id}`);
    const data: JikanResponse<Anime> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar anime por ID:', error);
    throw error;
  }
}

// Buscar manga por ID
export async function getMangaById(id: number): Promise<Manga> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/manga/${id}`);
    const data: JikanResponse<Manga> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar manga por ID:', error);
    throw error;
  }
}

// Buscar personagem por ID
export async function getCharacterById(id: number): Promise<Character> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/characters/${id}`);
    const data: JikanResponse<Character> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro ao buscar personagem por ID:', error);
    throw error;
  }
}

// Buscar personagens de um anime específico
export async function getAnimeCharacters(animeId: number): Promise<Character[]> {
  try {
    const response = await fetchWithRateLimit(`${BASE_URL}/anime/${animeId}/characters`);
    const data: { data: Array<{ character: Character }> } = await response.json();
    // A API retorna um array de objetos com { character, role }, então extraímos apenas os personagens
    return data.data.map(item => item.character).slice(0, 50); // Limita a 50 personagens
  } catch (error) {
    console.error('Erro ao buscar personagens do anime:', error);
    throw error;
  }
}
