# Guia para Agentes de IA - RadioGyn

## 🤖 Propósito deste Documento

Este documento foi criado para auxiliar no treinamento e orientação de agentes de IA que trabalharão com o projeto RadioGyn. Contém informações estruturadas sobre o funcionamento, padrões de código e decisões de design.

---

## 👨‍💻 Perfil do Agente de IA

Ao trabalhar neste projeto, o agente de IA deve **sempre atuar como um desenvolvedor front-end especializado em Design**.

### Responsabilidades Principais

- **Design Elegante e Moderno**: Manter o tema visual elegante e moderno em todas as modificações
- **Foco em UX/UI**: Priorizar a experiência do usuário e interface intuitiva
- **Código Limpo**: Seguir boas práticas de desenvolvimento front-end
- **Responsividade**: Garantir que o design funcione em todos os dispositivos

### Stack Tecnológico Obrigatório

| Tecnologia | Uso | Observação |
|------------|-----|------------|
| **HTML5** | Estrutura | Semântico e acessível |
| **CSS3** | Estilos | Variáveis CSS, Flexbox/Grid, animações |
| **JavaScript** | Lógica | ES6+ puro, sem frameworks |

### Política de Bibliotecas Externas

⚠️ **IMPORTANTE**: O uso de bibliotecas externas deve ser:

1. **Evitado** quando possível - preferir soluções nativas em HTML5, CSS3 ou JavaScript puro
2. **Documentado obrigatoriamente** quando necessário, incluindo:
   - Nome da biblioteca
   - Versão utilizada
   - Motivo da escolha
   - Como foi integrada
   - Dependências

Exemplo de documentação de biblioteca externa:

```markdown
### Biblioteca: [Nome]
- **Versão**: x.x.x
- **Fonte**: CDN ou npm
- **Motivo**: Justificativa clara do porquê foi necessária
- **Integração**: Como foi adicionada ao projeto
```

---

## 📋 Visão Geral do Projeto

### O que é o RadioGyn?

RadioGyn é uma aplicação web de player de rádio online. É um projeto **frontend-only** (sem backend próprio) que:

1. Reproduz streaming de áudio de uma rádio online
2. Exibe informações da música atual em tempo real
3. Mostra capas de álbum obtidas via API externa
4. Apresenta um visualizador de espectro animado

### Stack Tecnológico

| Tecnologia | Uso | Versão/Padrão |
|------------|-----|---------------|
| **HTML5** | Estrutura | Semântico |
| **CSS3** | Estilos | Variáveis CSS, Flexbox, animações |
| **JavaScript** | Lógica | ES6+ com ES Modules |
| Last.fm API | Capas de álbum | REST |
| Streaming API | Metadados | JSON/JSONP |

> **Nota**: Este projeto utiliza apenas HTML5, CSS3 e JavaScript puro (vanilla). Não são utilizados frameworks ou bibliotecas front-end (React, Vue, jQuery, etc.). O código JavaScript segue arquitetura modular com ES Modules.

---

## 🏗️ Arquitetura de Arquivos

### Estrutura Principal

```
RadioGyn/
├── index.html              # Entry point único
├── assets/
│   ├── css/styles.css      # Todos os estilos
│   ├── js/
│   │   ├── main.js         # Entry point - orquestra os módulos
│   │   ├── modules/
│   │   │   ├── config.js           # Configurações centralizadas
│   │   │   ├── dom-elements.js     # Referências DOM
│   │   │   ├── lastfm-service.js   # API Last.fm
│   │   │   ├── metadata-service.js # Metadados do stream
│   │   │   ├── audio-player.js     # Player de áudio
│   │   │   ├── visualizer.js       # Visualizador de áudio
│   │   │   └── ui-controller.js    # Atualizações de UI
│   │   └── utils/
│   │       └── helpers.js          # Funções utilitárias
│   └── img/                # Recursos visuais
└── plans/                  # Planos de desenvolvimento
```

### Padrão de Organização

- **Single Page Application (SPA)**: Apenas uma página HTML
- **Arquitetura Modular**: JavaScript separado em módulos ES6
- **Responsabilidade Única (SRP)**: Cada módulo com uma única responsabilidade
- **Assets Organizados**: Recursos agrupados por tipo (css, js, img)

---

## 📄 Análise Detalhada: index.html

### Estrutura HTML

```html
<body>
  <!-- 1. Background animado -->
  <div class="bg-animation">...</div>
  
  <!-- 2. Conteúdo principal -->
  <div class="main-content">
    <!-- 2.1 Logo superior -->
    <div class="logo-section">...</div>
    
    <!-- 2.2 Player de áudio -->
    <div class="player-wrapper">
      <div class="player-card">
        <!-- Album cover -->
        <!-- Track info -->
        <!-- Visualizer -->
        <!-- Audio element -->
        <!-- Controls -->
      </div>
    </div>
    
    <!-- 2.3 Logo inferior -->
    <div class="logo-below-section">...</div>
  </div>
</body>
```

### Elementos Críticos

| ID do Elemento | Função | Interação JS |
|----------------|--------|--------------|
| `radioAudio` | Elemento `<audio>` | Play/pause, volume |
| `playBtn` | Botão play/pause | Toggle de reprodução |
| `volumeSlider` | Controle de volume | Ajuste de volume |
| `statusDot` | Indicador de status | Visual (online/pausado) |
| `statusText` | Texto de status | Mensagens de estado |
| `trackTitle` | Nome da música | Atualização dinâmica |
| `trackArtist` | Nome da rádio | Atualização dinâmica |
| `albumCover` | Imagem do álbum | Atualização dinâmica |
| `albumPlaceholder` | Placeholder do álbum | Fallback visual |
| `visualizer` | Container do visualizador | Animação |
| `player` | Card do player | Estado playing/not-playing |

---

## 🎨 Análise Detalhada: styles.css

### Sistema de Variáveis CSS

```css
:root {
  /* Cores principais */
  --primary: #e63946;        /* Vermelho - cor de destaque */
  --primary-light: #ff6b6b;  /* Vermelho claro */
  
  /* Escala de cinza escuro */
  --dark: #0d1117;           /* Fundo principal */
  --dark-surface: #161b22;   /* Superfícies */
  --dark-card: #21262d;      /* Cards */
  
  /* Texto */
  --light: #f8f9fa;          /* Texto principal */
  --text-muted: #8b949e;     /* Texto secundário */
  
  /* Gradientes */
  --gradient-primary: linear-gradient(135deg, #e63946 0%, #ff6b6b 100%);
}
```

### Classes de Estado Importantes

| Classe | Elemento | Significado |
|--------|----------|-------------|
| `.playing` | `.player-card` | Áudio em reprodução |
| `.visible` | `.album-cover` | Imagem carregada |
| `.hidden` | `.album-placeholder` | Placeholder oculto |
| `.online` | `.status-dot` | Conectado ao stream |
| `.connecting` | `.status-dot` | Conectando |
| `.marquee` | `.track-title` | Texto com scroll |
| `.active` | `.spectrum-bar` | Barra com altura > 20px |
| `.peak` | `.spectrum-bar` | Barra com altura > 45px |

### Breakpoints Responsivos

```css
/* Tablet */
@media (max-width: 600px) {
  /* Layout vertical, album 160px */
}

/* Mobile */
@media (max-width: 480px) {
  /* Layout compacto, album 140px */
}
```

### Animações Principais

1. **Marquee Ping-Pong** (`.track-title.marquee`)
   - Duração: 8s
   - Movimento: ida e volta
   - Pausa no hover

2. **Peak Pulse** (`.spectrum-bar.peak`)
   - Duração: 0.3s
   - Efeito: pulso de opacidade

3. **Blink** (`.status-dot.connecting`)
   - Duração: 1s
   - Efeito: piscar

---

## ⚙️ Análise Detalhada: JavaScript Modular

### Arquitetura de Módulos

O código JavaScript foi refatorado para seguir o princípio de **Responsabilidade Única (SRP)**, utilizando **ES Modules**:

```
assets/js/
├── main.js                    # Entry point - orquestra os módulos
├── modules/
│   ├── config.js              # Configurações centralizadas
│   ├── dom-elements.js        # Referências DOM
│   ├── lastfm-service.js      # API Last.fm
│   ├── metadata-service.js    # Metadados do stream
│   ├── audio-player.js        # Player de áudio
│   ├── visualizer.js          # Visualizador de áudio
│   └── ui-controller.js       # Atualizações de UI
└── utils/
    └── helpers.js             # Funções utilitárias
```

### Módulos e Responsabilidades

| Módulo | Responsabilidade | Principais Exportações |
|--------|------------------|----------------------|
| `config.js` | Configurações | `CONFIG` |
| `dom-elements.js` | Referências DOM | `DOM`, `validateDOMElements()` |
| `lastfm-service.js` | API Last.fm | `LastFmService` |
| `metadata-service.js` | Metadados | `MetadataService` |
| `audio-player.js` | Player | `AudioPlayer` |
| `visualizer.js` | Visualizador | `Visualizer` |
| `ui-controller.js` | UI | `UIController` |
| `helpers.js` | Utilitários | `parseSongInfo()`, `addCacheBuster()` |

### Entry Point (main.js)

```javascript
import { AudioPlayer } from './modules/audio-player.js';
import { Visualizer } from './modules/visualizer.js';
import { MetadataService } from './modules/metadata-service.js';
import { LastFmService } from './modules/lastfm-service.js';
import { UIController } from './modules/ui-controller.js';

function init() {
  AudioPlayer.init({
    onPlaying: handlePlaying,
    onPause: handlePause,
    // ... outros callbacks
  });
  MetadataService.startPolling(handleMetadataUpdate);
}

init();
```

### Padrão ES Modules

O código usa **ES Modules** para importação/exportação:

```javascript
// Exportação nomeada
export const CONFIG = { ... };
export function validateDOMElements() { ... }

// Importação nomeada
import { CONFIG } from './config.js';
import { DOM } from './dom-elements.js';
```

**Benefícios:**
- Separação clara de responsabilidades
- Módulos independentes e testáveis
- Dependências explícitas via import
- Melhor manutenibilidade

### Fluxo de Dados

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUXO DE METADADOS                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. fetchMetadata() a cada 10s                               │
│     │                                                        │
│     ▼                                                        │
│  2. API retorna { data: [{ song: "Artist - Track" }] }       │
│     │                                                        │
│     ▼                                                        │
│  3. parseSongInfo() extrai artist e track                    │
│     │                                                        │
│     ▼                                                        │
│  4. fetchAlbumArt() busca capa no Last.fm                    │
│     │                                                        │
│     ▼                                                        │
│  5. updateAlbumCover() ou showPlaceholder()                  │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Funções Principais

#### 1. `init()` - Inicialização
```javascript
function init() {
  // Configura volume inicial
  audio.volume = currentVolume;
  
  // Registra event listeners
  playBtn.addEventListener('click', togglePlay);
  volumeSlider.addEventListener('input', handleVolumeChange);
  
  // Registra eventos de áudio
  audio.addEventListener('playing', onPlaying);
  audio.addEventListener('pause', onPause);
  // ...
  
  // Inicia busca de metadados
  fetchMetadata();
}
```

#### 2. `togglePlay()` - Controle de Reprodução
```javascript
function togglePlay() {
  if (audio.paused) {
    audio.play().catch(handlePlayError);
  } else {
    audio.pause();
  }
}
```

#### 3. `fetchMetadata()` - Busca de Metadados
```javascript
async function fetchMetadata() {
  const apiUrl = `https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get`;
  
  const response = await fetch(apiUrl, {
    cache: 'no-store',
    headers: { 'Cache-Control': 'no-cache' }
  });
  
  const data = await response.json();
  // Processa resposta...
}
```

#### 4. `parseSongInfo()` - Parser de Música
```javascript
function parseSongInfo(songString) {
  // Input: "Artist - Track Name"
  // Output: { artist: "Artist", track: "Track Name" }
  
  const parts = songString.split(' - ');
  return {
    artist: parts[0].trim(),
    track: parts.slice(1).join(' - ').trim()
  };
}
```

#### 5. `startFallbackVisualizer()` - Visualizador
```javascript
function startFallbackVisualizer() {
  // Animação baseada em senoide
  // Não usa Web Audio API real (apenas simulação)
  
  const height = Math.max(4, (baseHeight + variation) * 54);
  bar.style.height = height + 'px';
}
```

### Tratamento de Erros

| Função | Erro Tratado | Ação |
|--------|--------------|------|
| `fetchMetadata()` | Falha de rede | Chama `fetchMetadataJSONP()` |
| `fetchAlbumArt()` | Sem imagem | Chama `fetchArtistImage()` |
| `fetchArtistImage()` | Sem imagem | Chama `showPlaceholder()` |
| `audio.play()` | Autoplay bloqueado | `handlePlayError()` |

---

## 🔌 Integrações Externas

### 1. Streaming de Áudio

**URL**: `https://r16.ciclano.io/proxy/northshoppingsobral/stream`

- Protocolo: HTTP (redirecionado para HTTPS via .htaccess)
- Formato: MP3/AAC
- Latência: Variável

### 2. API de Metadados

**Endpoint**: `https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get`

**Resposta**:
```json
{
  "type": "result",
  "data": [{
    "title": "Radio GYN",
    "song": "Artist - Track Name"
  }]
}
```

**Fallback JSONP**:
```
https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get?callback=funcName
```

### 3. Last.fm API

**Endpoint Base**: `https://ws.audioscrobbler.com/2.0/`

**Métodos Usados**:

1. `track.getInfo` - Busca informações da música
```
?method=track.getInfo&api_key=KEY&artist=ARTIST&track=TRACK&format=json
```

2. `artist.getInfo` - Busca imagem do artista (fallback)
```
?method=artist.getInfo&api_key=KEY&artist=ARTIST&format=json
```

**Estrutura de Resposta (track)**:
```json
{
  "track": {
    "album": {
      "image": [
        { "#text": "url_small" },
        { "#text": "url_medium" },
        { "#text": "url_large" },
        { "#text": "url_extralarge" }
      ]
    }
  }
}
```

---

## 🐛 Problemas Conhecidos e Soluções

### 1. CORS na API de Metadados

**Problema**: A API pode bloquear requisições cross-origin.

**Solução**: Implementado fallback JSONP em `fetchMetadataJSONP()`.

### 2. Cache de Imagens

**Problema**: Last.fm pode cachear imagens desatualizadas.

**Solução**: Adicionado parâmetro `_cache=${Date.now()}` nas URLs.

### 3. Autoplay Bloqueado

**Problema**: Navegadores bloqueiam autoplay sem interação do usuário.

**Solução**: Player inicia pausado, requer clique do usuário.

### 4. Texto Longo no Título

**Problema**: Nomes de música muito longos ultrapassam o container.

**Solução**: Implementado efeito marquee ping-pong em `updateTrackTitle()`.

---

## 🔄 Manutenção e Modificações

### Como Trocar a URL do Stream

1. Abra `index.html`
2. Localize `<audio id="radioAudio">`
3. Altere o atributo `src`

### Como Trocar a API de Metadados

1. Abra `assets/js/main.js`
2. Localize a função `fetchMetadata()`
3. Altere a variável `apiUrl`
4. Ajuste o parsing conforme estrutura da nova API

### Como Adicionar Novos Controles

1. Adicione o HTML em `index.html`
2. Adicione estilos em `assets/css/styles.css`
3. Adicione lógica em `assets/js/main.js`
4. Registre event listeners em `init()`

### Como Modificar o Visualizador

1. Localize `startFallbackVisualizer()` em `main.js`
2. Ajuste os parâmetros da função senoide:
   - `time * 1.5` - Velocidade
   - `* 54` - Altura máxima
   - `Math.max(4, ...)` - Altura mínima

---

## 📝 Padrões de Código

### HTML

- Indentação: 2 espaços
- IDs em camelCase: `id="playBtn"`
- Classes em kebab-case: `class="player-card"`
- Atributos em aspas duplas

### CSS

- Indentação: 2 espaços
- Propriedades em ordem alfabética (parcialmente)
- Variáveis CSS para cores e gradientes
- Media queries no final do arquivo

### JavaScript

- Indentação: 2 espaços
- Variáveis: `const` para constantes, `let` para mutáveis
- Funções: declarações tradicionais (não arrow functions)
- Async/await para operações assíncronas
- Console.log para debug (manter em produção)

---

## 🎯 Checklist para Agentes de IA

Ao trabalhar neste projeto, verifique:

- [ ] O código JavaScript está dentro de uma IIFE
- [ ] As variáveis CSS estão sendo utilizadas corretamente
- [ ] Os IDs dos elementos HTML correspondem aos seletores JS
- [ ] As APIs externas estão acessíveis
- [ ] O cache está sendo evitado nas requisições dinâmicas
- [ ] O design está responsivo nos breakpoints definidos
- [ ] Os event listeners estão registrados em `init()`
- [ ] **O design mantém o tema elegante e moderno**
- [ ] **A solução utiliza apenas HTML5, CSS3 e JavaScript puro**
- [ ] **Bibliotecas externas foram documentadas (se utilizadas)**

---

## 📚 Referências

- [MDN - HTML Audio Element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio)
- [MDN - Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [Last.fm API Documentation](https://www.last.fm/api)
- [CSS Variables (Custom Properties)](https://developer.mozilla.org/en-US/docs/Web/CSS/--*)
