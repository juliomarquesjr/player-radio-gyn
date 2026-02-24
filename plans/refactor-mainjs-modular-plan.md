# Plano de Refatoração: main.js Modular

## 📋 Visão Geral

O arquivo [`main.js`](assets/js/main.js) atual possui **558 linhas** com múltiplas responsabilidades misturadas, violando o **Princípio da Responsabilidade Única (SRP)** do Clean Code.

Este plano propõe a segmentação em **módulos independentes** seguindo o padrão **ES Modules**.

---

## 🎯 Objetivos

1. **Separar responsabilidades** - Cada módulo com uma única responsabilidade
2. **Melhorar testabilidade** - Módulos isolados são mais fáceis de testar
3. **Facilitar manutenção** - Alterações localizadas em módulos específicos
4. **Reutilização** - Módulos podem ser reutilizados em outros projetos
5. **Manter compatibilidade** - Funcionalidade idêntica após refatoração

---

## 📁 Estrutura Proposta

```
assets/js/
├── main.js                    # Entry point - orquestra os módulos
├── modules/
│   ├── config.js              # Configurações centralizadas
│   ├── dom-elements.js        # Referências DOM centralizadas
│   ├── lastfm-service.js      # API Last.fm
│   ├── metadata-service.js    # API de metadados do stream
│   ├── audio-player.js        # Controle do player de áudio
│   ├── visualizer.js          # Visualizador de áudio
│   └── ui-controller.js       # Atualizações de UI
└── utils/
    └── helpers.js             # Funções utilitárias
```

---

## 🧩 Detalhamento dos Módulos

### 1. `config.js` - Configurações Centralizadas

```javascript
// Configurações da aplicação
export const CONFIG = {
  lastfm: {
    apiKey: 'd2503c29f575ba50da115544ae9353a6',
    apiUrl: 'https://ws.audioscrobbler.com/2.0/'
  },
  stream: {
    metadataUrl: 'https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get',
    metadataPollingInterval: 10000
  },
  audio: {
    defaultVolume: 0.8
  },
  visualizer: {
    fftSize: 64,
    smoothingTimeConstant: 0.75,
    minDecibels: -90,
    maxDecibels: -10
  }
};
```

**Responsabilidade**: Centralizar todas as configurações da aplicação.

---

### 2. `dom-elements.js` - Referências DOM

```javascript
// Cache de elementos DOM
export const DOM = {
  audio: document.getElementById('radioAudio'),
  playBtn: document.getElementById('playBtn'),
  volumeSlider: document.getElementById('volumeSlider'),
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),
  trackTitle: document.getElementById('trackTitle'),
  trackArtist: document.getElementById('trackArtist'),
  playerCard: document.getElementById('player'),
  albumCover: document.getElementById('albumCover'),
  albumPlaceholder: document.getElementById('albumPlaceholder'),
  
  // Métodos utilitários
  getSpectrumBars() {
    return document.querySelectorAll('.spectrum-bar');
  }
};
```

**Responsabilidade**: Centralizar e cachear referências aos elementos DOM.

---

### 3. `lastfm-service.js` - API Last.fm

```javascript
import { CONFIG } from './config.js';

// Serviço para integração com Last.fm API
export const LastFmService = {
  
  async fetchAlbumArt(artist, track) {
    // Implementação movida de main.js
  },
  
  async fetchArtistImage(artist) {
    // Implementação movida de main.js
  },
  
  buildUrl(method, params) {
    // Helper para construir URLs da API
  }
};
```

**Responsabilidade**: Comunicação com a API do Last.fm para buscar capas de álbuns.

**Funções extraídas**:
- `fetchAlbumArt()` - linhas 58-103
- `fetchArtistImage()` - linhas 106-145

---

### 4. `metadata-service.js` - Metadados do Stream

```javascript
import { CONFIG } from './config.js';
import { parseSongInfo } from '../utils/helpers.js';

// Serviço para buscar metadados do stream de rádio
export const MetadataService = {
  let metadataInterval = null;
  let lastSong = '';
  
  async fetchMetadata() {
    // Implementação movida de main.js
  },
  
  fetchMetadataJSONP() {
    // Implementação movida de main.js
  },
  
  startPolling(callback) {
    // Inicia polling de metadados
  },
  
  stopPolling() {
    // Para o polling
  }
};
```

**Responsabilidade**: Buscar e gerenciar metadados da rádio (música atual, título).

**Funções extraídas**:
- `fetchMetadata()` - linhas 214-269
- `fetchMetadataJSONP()` - linhas 272-315
- `setupMetadataPolling()` - linhas 318-323

---

### 5. `audio-player.js` - Player de Áudio

```javascript
import { CONFIG } from './config.js';
import { DOM } from './dom-elements.js';

// Controlador do player de áudio
export const AudioPlayer = {
  init() {
    // Configura volume inicial e event listeners
  },
  
  togglePlay() {
    // Play/Pause
  },
  
  setVolume(value) {
    // Ajusta volume
  },
  
  // Event handlers
  onPlaying() {},
  onPause() {},
  onWaiting() {},
  onCanPlay() {},
  onError() {},
  onStalled() {}
};
```

**Responsabilidade**: Controle do elemento `<audio>` e eventos de reprodução.

**Funções extraídas**:
- `togglePlay()` - linhas 326-332
- `handlePlayError()` - linhas 335-338
- `handleVolumeChange()` - linhas 341-343
- Event handlers - linhas 521-553

---

### 6. `visualizer.js` - Visualizador de Áudio

```javascript
import { CONFIG } from './config.js';
import { DOM } from './dom-elements.js';

// Visualizador de áudio com Web Audio API
export const Visualizer = {
  let audioContext = null;
  let analyser = null;
  let sourceNode = null;
  let animationId = null;
  let visualizerMode = 'fallback';
  let visualizerAttempted = false;
  let previousBarHeights = [];
  
  start() {
    // Inicia visualizador
  },
  
  async initRealVisualizer() {
    // Configura Web Audio API
  },
  
  drawRealVisualizer() {
    // Desenha com dados reais de frequência
  },
  
  startFallbackVisualizer() {
    // Visualizador simulado
  },
  
  stop() {
    // Para animação
  }
};
```

**Responsabilidade**: Visualização de áudio com Web Audio API ou fallback animado.

**Funções extraídas**:
- `startVisualizer()` - linhas 352-365
- `initRealVisualizer()` - linhas 368-417
- `drawRealVisualizer()` - linhas 420-470
- `startFallbackVisualizer()` - linhas 472-504
- `stopVisualizer()` - linhas 506-519

---

### 7. `ui-controller.js` - Controlador de UI

```javascript
import { DOM } from './dom-elements.js';

// Controlador de atualizações de UI
export const UIController = {
  updateAlbumCover(imageUrl) {
    // Atualiza capa do álbum
  },
  
  showPlaceholder() {
    // Mostra placeholder da capa
  },
  
  updateTrackTitle(text) {
    // Atualiza título com efeito marquee
  },
  
  updateStatus(status, text) {
    // Atualiza status do player
  }
};
```

**Responsabilidade**: Atualizações visuais na interface do usuário.

**Funções extraídas**:
- `updateAlbumCover()` - linhas 148-167
- `showPlaceholder()` - linhas 170-173
- `updateTrackTitle()` - linhas 176-193
- `updateStatus()` - linhas 346-349

---

### 8. `utils/helpers.js` - Funções Utilitárias

```javascript
// Funções auxiliares reutilizáveis

export function parseSongInfo(songString) {
  if (!songString) return { artist: null, track: null };
  
  const parts = songString.split(' - ');
  
  if (parts.length >= 2) {
    return {
      artist: parts[0].trim(),
      track: parts.slice(1).join(' - ').trim()
    };
  }
  
  return { artist: null, track: songString };
}

export function addCacheBuster(url) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}_cache=${Date.now()}`;
}
```

**Responsabilidade**: Funções utilitárias puras e reutilizáveis.

**Funções extraídas**:
- `parseSongInfo()` - linhas 196-211

---

## 🔄 Fluxo de Dependências

```mermaid
graph TD
    A[main.js - Entry Point] --> B[config.js]
    A --> C[dom-elements.js]
    A --> D[audio-player.js]
    A --> E[visualizer.js]
    A --> F[metadata-service.js]
    A --> G[ui-controller.js]
    
    D --> B
    D --> C
    E --> B
    E --> C
    F --> B
    F --> H[helpers.js]
    G --> C
    
    F --> I[lastfm-service.js]
    I --> B
```

---

## 📝 main.js Refatorado

Após a refatoração, o `main.js` será apenas um **orquestrador**:

```javascript
/**
 * RadioGyn - Main Entry Point
 * Orquestra os módulos da aplicação
 */

import { CONFIG } from './modules/config.js';
import { DOM } from './modules/dom-elements.js';
import { AudioPlayer } from './modules/audio-player.js';
import { Visualizer } from './modules/visualizer.js';
import { MetadataService } from './modules/metadata-service.js';
import { LastFmService } from './modules/lastfm-service.js';
import { UIController } from './modules/ui-controller.js';

// Estado global mínimo
let lastSong = '';

// Inicialização
function init() {
  AudioPlayer.init({
    onPlaying: handlePlaying,
    onPause: handlePause,
    onWaiting: handleWaiting,
    onCanPlay: handleCanPlay,
    onError: handleError,
    onStalled: handleStalled
  });
  
  MetadataService.startPolling(handleMetadata);
}

// Callbacks
function handlePlaying() {
  DOM.playerCard.classList.add('playing');
  UIController.updateStatus('online', 'Ao Vivo');
  Visualizer.start();
}

function handlePause() {
  DOM.playerCard.classList.remove('playing');
  UIController.updateStatus('', 'Pausado');
  Visualizer.stop();
}

async function handleMetadata(data) {
  if (data.song) {
    UIController.updateTrackTitle(data.song);
    
    if (data.song !== lastSong) {
      lastSong = data.song;
      const { artist, track } = parseSongInfo(data.song);
      
      if (artist && track) {
        const imageUrl = await LastFmService.fetchAlbumArt(artist, track);
        if (imageUrl) {
          UIController.updateAlbumCover(imageUrl);
        }
      }
    }
  }
  
  if (data.title) {
    DOM.trackArtist.textContent = data.title;
  }
}

// Start
init();
```

---

## ✅ Benefícios da Refatoração

| Aspecto | Antes | Depois |
|---------|-------|--------|
| **Linhas por arquivo** | 558 em 1 arquivo | ~50-100 por arquivo |
| **Responsabilidades** | 5+ misturadas | 1 por módulo |
| **Testabilidade** | Difícil (IIFE monolítico) | Fácil (módulos isolados) |
| **Reutilização** | Não possível | Módulos independentes |
| **Manutenção** | Alterações em arquivo grande | Alterações em módulos específicos |
| **Debug** | Difícil rastreamento | Responsabilidades isoladas |

---

## 🚀 Ordem de Implementação

1. **Criar estrutura de pastas** - `modules/` e `utils/`
2. **Extrair `config.js`** - Configurações centralizadas
3. **Extrair `dom-elements.js`** - Referências DOM
4. **Extrair `utils/helpers.js`** - Funções utilitárias
5. **Extrair `lastfm-service.js`** - API Last.fm
6. **Extrair `ui-controller.js`** - Atualizações de UI
7. **Extrair `visualizer.js`** - Visualizador
8. **Extrair `metadata-service.js`** - Metadados
9. **Extrair `audio-player.js`** - Player de áudio
10. **Refatorar `main.js`** - Entry point orquestrador
11. **Atualizar `index.html`** - Adicionar `type="module"` ao script
12. **Testar funcionalidade** - Garantir comportamento idêntico

---

## ⚠️ Considerações Importantes

### Compatibilidade com ES Modules

O `index.html` precisará ser atualizado:

```html
<!-- Antes -->
<script src="assets/js/main.js"></script>

<!-- Depois -->
<script type="module" src="assets/js/main.js"></script>
```

### Suporte a Navegadores Antigos

ES Modules são suportados em:
- Chrome 61+
- Firefox 60+
- Safari 11+
- Edge 16+

Para navegadores mais antigos, seria necessário um **bundler** (Webpack, Rollup, Vite) ou **transpiler** (Babel).

### Estado Compartilhado

O estado `lastSong` e `previousBarHeights` precisarão ser gerenciados entre módulos. Opções:
1. **Estado global mínimo** no `main.js`
2. **Event Bus** para comunicação entre módulos
3. **Injeção de dependências** via callbacks

---

## 📊 Comparação de Complexidade

### Antes (main.js único)
```
Cyclomatic Complexity: Alta
Acoplamento: Alto
Coesão: Baixa
```

### Depois (módulos)
```
Cyclomatic Complexity: Baixa por módulo
Acoplamento: Baixo (dependências claras)
Coesão: Alta (cada módulo tem responsabilidade única)
```

---

## 🤔 Perguntas para o Usuário

1. **Deseja manter compatibilidade com navegadores antigos?** Se sim, precisaremos de um bundler.

2. **Prefere módulos ES6 ou objetos literais?** ES Modules são mais modernos, objetos literais são mais simples.

3. **Deseja adicionar testes unitários?** A estrutura modular facilita a adição de Jest ou Vitest.

4. **Quer manter o IIFE ou migrar para ES Modules completos?** IIFE encapsula, ES Modules são mais limpos.
