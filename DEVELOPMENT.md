# Guia de Desenvolvimento

## 🏗️ Estrutura do Projeto

O projeto está organizado seguindo as melhores práticas de React e TypeScript:

```
src/
├── components/          # Componentes reutilizáveis
│   ├── Header.tsx      # Cabeçalho com estatísticas e navegação
│   └── Menu.tsx        # Menu principal com seleção de modos
│
├── games/              # Componentes dos modos de jogo
│   ├── GuessAnime.tsx     # Modo: Adivinhar anime pelo poster
│   ├── GuessCharacter.tsx # Modo: Identificar personagens
│   ├── GuessManga.tsx     # Modo: Reconhecer mangás
│   └── GuessStudio.tsx    # Modo: Identificar estúdio produtor
│
├── hooks/              # Hooks customizados
│   └── useGame.ts      # Hook para gerenciar estado e pontuação
│
├── services/           # Serviços e integrações de API
│   └── jikanApi.ts     # Cliente da API Jikan com rate limiting
│
├── types/              # Definições de tipos TypeScript
│   └── anime.ts        # Interfaces e tipos do domínio
│
├── utils/              # Utilitários e helpers
│   ├── constants.ts    # Constantes e configurações
│   └── helpers.ts      # Funções auxiliares
│
├── App.tsx             # Componente raiz com roteamento
├── App.css             # Estilos globais e tema
├── main.tsx            # Entry point da aplicação
└── index.css           # Reset CSS
```

## 🎮 Arquitetura dos Jogos

Todos os modos de jogo seguem o mesmo padrão:

### 1. Estado Local
Cada jogo mantém:
- Lista de itens carregados da API
- Item atual sendo exibido
- Opções de resposta
- Estado de loading/erro
- Feedback de resposta (correto/errado)

### 2. Fluxo de Jogo
```typescript
useEffect → loadData() → generateQuestion() → handleAnswer() → generateQuestion()
```

### 3. Hook Customizado `useGame`
Gerencia:
- Pontuação total
- Sequência de acertos
- Melhor sequência
- Total de jogos
- Persistência no localStorage

## 🛠️ Adicionando um Novo Modo de Jogo

### Passo 1: Criar o Componente

```typescript
// src/games/GuessNewMode.tsx
import React, { useState, useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { Header } from '../components/Header';
import { SeuTipo } from '../types/anime';
import { suaFuncaoAPI } from '../services/jikanApi';

interface GuessNewModeProps {
  onBackToMenu: () => void;
}

export const GuessNewMode: React.FC<GuessNewModeProps> = ({ onBackToMenu }) => {
  const { gameState, addScore, resetStreak } = useGame('newmode');
  const [data, setData] = useState<SeuTipo[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Seu código aqui...
  
  return (
    <div className="game-container">
      <Header 
        gameState={gameState} 
        mode="Seu Novo Modo" 
        onBackToMenu={onBackToMenu} 
      />
      {/* Seu conteúdo aqui */}
    </div>
  );
};
```

### Passo 2: Adicionar ao Type GameMode

```typescript
// src/types/anime.ts
export type GameMode = 'anime' | 'character' | 'manga' | 'studio' | 'newmode';
```

### Passo 3: Adicionar ao Menu

```typescript
// src/components/Menu.tsx
const gameModes = [
  // ... modos existentes
  {
    mode: 'newmode' as GameMode,
    title: '🎯 Seu Novo Modo',
    description: 'Descrição do novo modo',
    color: '#sua-cor',
  },
];
```

### Passo 4: Adicionar ao App

```typescript
// src/App.tsx
import { GuessNewMode } from './games/GuessNewMode';

// No switch:
case 'newmode':
  return <GuessNewMode onBackToMenu={handleBackToMenu} />;
```

## 📡 Trabalhando com a API Jikan

### Rate Limiting Automático

O serviço já implementa controle de rate limiting:

```typescript
// src/services/jikanApi.ts
const MIN_REQUEST_INTERVAL = 350; // 350ms entre requisições

async function fetchWithRateLimit(url: string): Promise<Response> {
  // Aguarda se necessário
  // Tenta novamente se receber 429
  // Retorna a resposta
}
```

### Adicionando Novos Endpoints

```typescript
// src/services/jikanApi.ts
export async function getNovoEndpoint(param: number): Promise<TipoRetorno> {
  try {
    const response = await fetchWithRateLimit(
      `${BASE_URL}/seu-endpoint/${param}`
    );
    const data: JikanResponse<TipoRetorno> = await response.json();
    return data.data;
  } catch (error) {
    console.error('Erro:', error);
    throw error;
  }
}
```

## 🎨 Customizando Estilos

### Variáveis CSS

Edite as variáveis no `App.css`:

```css
:root {
  --primary: #6366f1;
  --secondary: #8b5cf6;
  --success: #10b981;
  --error: #ef4444;
  /* ... */
}
```

### Animações

Adicione novas animações:

```css
@keyframes minhaAnimacao {
  from { /* estado inicial */ }
  to { /* estado final */ }
}

.minha-classe {
  animation: minhaAnimacao 1s ease;
}
```

## 💾 Sistema de Pontuação

### Formato de Armazenamento

```typescript
{
  score: number,        // Pontuação total
  streak: number,       // Sequência atual
  bestStreak: number,   // Melhor sequência
  totalGames: number    // Total de jogos
}
```

### LocalStorage Keys

```
anime-game-stats-anime
anime-game-stats-character
anime-game-stats-manga
anime-game-stats-studio
```

### Resetar Estatísticas

```typescript
const { resetGame } = useGame('anime');
resetGame(); // Reseta estatísticas do modo
```

## 🧪 Testando

### Testar Rate Limiting

1. Abra DevTools → Network
2. Faça várias ações rápidas
3. Observe que as requisições respeitam o intervalo mínimo

### Testar Persistência

1. Jogue alguns rounds
2. Feche o navegador
3. Abra novamente
4. Verifique se as estatísticas foram mantidas

### Testar Responsividade

1. Abra DevTools → Device Toolbar
2. Teste em diferentes tamanhos:
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (1920px)

## 📝 Boas Práticas

### TypeScript

- ✅ Sempre defina tipos explícitos
- ✅ Use interfaces para objetos complexos
- ✅ Evite `any` - use `unknown` se necessário
- ✅ Use enums ou union types para valores fixos

### React

- ✅ Use componentes funcionais
- ✅ Prefira hooks ao estado de classe
- ✅ Memoize valores caros com `useMemo`
- ✅ Memoize callbacks com `useCallback`
- ✅ Extraia lógica complexa para hooks customizados

### Performance

- ✅ Carregue dados apenas quando necessário
- ✅ Use lazy loading para componentes grandes
- ✅ Implemente debounce em ações frequentes
- ✅ Otimize imagens (use WebP quando possível)

### API

- ✅ Sempre trate erros
- ✅ Implemente retry logic
- ✅ Respeite rate limits
- ✅ Cache dados quando apropriado

## 🐛 Debugging

### Logs Úteis

```typescript
// Ativar logs detalhados
localStorage.setItem('DEBUG', 'true');

// Na API
if (localStorage.getItem('DEBUG')) {
  console.log('Request:', url);
  console.log('Response:', data);
}
```

### Problemas Comuns

**Erro 429 (Rate Limit)**
- Aumente `MIN_REQUEST_INTERVAL` em `jikanApi.ts`
- Adicione mais delay após múltiplas requisições

**Imagens não carregam**
- Verifique se a URL está correta
- Use fallback: `image_url || small_image_url`
- Adicione tratamento de erro no `<img>`

**Estado não persiste**
- Verifique se o localStorage está habilitado
- Confirme que a chave está correta
- Teste em modo anônimo do navegador

## 🚀 Próximas Funcionalidades

Ideias para expandir o projeto:

- [ ] Sistema de conquistas
- [ ] Modo multiplayer (tempo real)
- [ ] Ranking global
- [ ] Modo de dificuldade
- [ ] Timer para respostas
- [ ] Dicas progressivas
- [ ] Modo treino (sem pontuação)
- [ ] Favoritos e revisão
- [ ] Compartilhamento nas redes sociais
- [ ] Tema claro/escuro
- [ ] Suporte a mais idiomas
- [ ] Sons e efeitos visuais
- [ ] PWA (Progressive Web App)

## 📚 Recursos

- [Jikan API Documentation](https://docs.api.jikan.moe/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)

---

**Dúvidas?** Abra uma issue no GitHub ou consulte a documentação oficial das tecnologias usadas.
