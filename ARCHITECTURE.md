# Arquitetura do Sistema - RadioGyn

## 📐 Visão Geral da Arquitetura

O RadioGyn é uma aplicação **frontend-only** que segue o padrão de **Single Page Application (SPA)** simplificada, sem frameworks.

```
┌─────────────────────────────────────────────────────────────────┐
│                        NAVEGADOR DO USUÁRIO                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    index.html                              │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐   │   │
│  │  │   HTML5     │  │   CSS3      │  │   JavaScript    │   │   │
│  │  │  Estrutura  │  │   Estilos   │  │   Lógica        │   │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                   <audio> Element                         │   │
│  │              Reprodução de Streaming                      │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
                               │
                               │ HTTP/HTTPS
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      SERVIÇOS EXTERNOS                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐    │
│  │  Streaming     │  │  Metadata      │  │  Last.fm       │    │
│  │  Server        │  │  API           │  │  API           │    │
│  │  (Áudio)       │  │  (Info Música) │  │  (Capas)       │    │
│  └────────────────┘  └────────────────┘  └────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🧩 Componentes do Sistema

### 1. Camada de Apresentação (HTML/CSS)

#### Estrutura HTML

```
index.html
├── <head>
│   ├── Meta tags (charset, viewport, description)
│   ├── Google Fonts (Outfit, Space Grotesk)
│   ├── Link para styles.css
│   └── Favicon
│
└── <body>
    ├── .bg-animation (Background)
    │   └── .bg-gradient
    │
    └── .main-content
        ├── .logo-section (Logo superior)
        ├── .player-wrapper (Player principal)
        │   └── .player-card
        │       ├── .player-main-row
        │       │   ├── .album-cover-wrapper
        │       │   │   ├── img#albumCover
        │       │   │   └── .album-cover-placeholder
        │       │   └── .player-right-content
        │       │       ├── .track-info
        │       │       │   ├── .now-playing-label
        │       │       │   ├── .track-title-wrapper
        │       │       │   │   └── h2#trackTitle
        │       │       │   └── p#trackArtist
        │       │       └── .visualizer
        │       │           └── .spectrum
        │       │               └── .spectrum-bar (x24)
        │       ├── audio#radioAudio
        │       └── .player-controls
        │           ├── button#playBtn
        │           ├── .volume-wrapper
        │           │   ├── svg (ícone)
        │           │   └── input#volumeSlider
        │           └── .status-wrapper
        │               ├── span#statusDot
        │               └── span#statusText
        │
        └── .logo-below-section (Logo inferior)
```

#### Sistema de Estilos CSS

```
styles.css
├── :root (Variáveis CSS)
├── Reset CSS
├── Background
├── Main Content
├── Logo
├── Player Wrapper
├── Player Card
├── Album Cover
├── Track Info
├── Visualizer
├── Player Controls
├── Status
├── Responsive (@media queries)
└── Logo Below
```

### 2. Camada de Lógica (JavaScript)

#### Arquitetura Modular (ES Modules)

O JavaScript foi refatorado para seguir o princípio de **Responsabilidade Única (SRP)**, utilizando **ES Modules** para separação de concerns.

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

#### Módulos Detalhados

##### `config.js` - Configurações Centralizadas
```javascript
export const CONFIG = {
  lastfm: { apiKey: '...', apiUrl: '...' },
  stream: { metadataUrl: '...', metadataPollingInterval: 10000 },
  audio: { defaultVolume: 0.8 },
  visualizer: { fftSize: 64, smoothingTimeConstant: 0.75 }
};
```

##### `dom-elements.js` - Referências DOM
```javascript
export const DOM = {
  audio: document.getElementById('radioAudio'),
  playBtn: document.getElementById('playBtn'),
  // ... outras referências
  getSpectrumBars() { return document.querySelectorAll('.spectrum-bar'); }
};
```

##### `lastfm-service.js` - API Last.fm
```javascript
export const LastFmService = {
  async fetchAlbumArt(artist, track) { ... },
  async fetchArtistImage(artist) { ... }
};
```

##### `metadata-service.js` - Metadados do Stream
```javascript
export const MetadataService = {
  async fetchMetadata() { ... },
  startPolling(callback) { ... },
  stopPolling() { ... }
};
```

##### `audio-player.js` - Player de Áudio
```javascript
export const AudioPlayer = {
  init(callbacks) { ... },
  togglePlay() { ... },
  setVolume(value) { ... },
  isPlaying() { ... }
};
```

##### `visualizer.js` - Visualizador de Áudio
```javascript
export const Visualizer = {
  start() { ... },
  stop() { ... },
  getMode() { ... }
};
```

##### `ui-controller.js` - Controlador de UI
```javascript
export const UIController = {
  updateAlbumCover(imageUrl) { ... },
  showPlaceholder() { ... },
  updateTrackTitle(text) { ... },
  updateStatus(status, text) { ... }
};
```

##### `main.js` - Entry Point
```javascript
import { AudioPlayer } from './modules/audio-player.js';
import { Visualizer } from './modules/visualizer.js';
// ... outros imports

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

---

## 🔄 Fluxo de Dados

### Fluxo de Reprodução de Áudio

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Usuário │     │  Botão   │     │  Audio   │     │ Streaming│
│          │     │  Play    │     │  Element │     │  Server  │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ Clique         │                │                │
     │───────────────>│                │                │
     │                │                │                │
     │                │ togglePlay()   │                │
     │                │───────────────>│                │
     │                │                │                │
     │                │                │ audio.play()   │
     │                │                │───────────────>│
     │                │                │                │
     │                │                │   HTTP Stream  │
     │                │                │<───────────────│
     │                │                │                │
     │                │                │ 'playing'      │
     │                │                │ event          │
     │                │                │───────┐        │
     │                │                │       │        │
     │                │                │<──────┘        │
     │                │                │                │
     │                │ onPlaying()    │                │
     │                │<───────────────│                │
     │                │                │                │
     │  Visualizador  │                │                │
     │  animado       │                │                │
     │<───────────────│                │                │
     │                │                │                │
```

### Fluxo de Metadados

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Timer   │     │ fetchMeta│     │ Metadata │     │  Last.fm │
│ (10s)    │     │  data()  │     │   API    │     │   API    │
└────┬─────┘     └────┬─────┘     └────┬─────┘     └────┬─────┘
     │                │                │                │
     │ setInterval    │                │                │
     │───────────────>│                │                │
     │                │                │                │
     │                │ GET request    │                │
     │                │───────────────>│                │
     │                │                │                │
     │                │ JSON response  │                │
     │                │<───────────────│                │
     │                │                │                │
     │                │ parseSongInfo()│                │
     │                │───────┐        │                │
     │                │       │        │                │
     │                │<──────┘        │                │
     │                │                │                │
     │                │ fetchAlbumArt()│                │
     │                │────────────────────────────────>│
     │                │                │                │
     │                │ Image URL      │                │
     │                │<────────────────────────────────│
     │                │                │                │
     │  UI Atualizada │                │                │
     │<───────────────│                │                │
     │                │                │                │
```

---

## 🎨 Sistema de Design

### Tokens de Design

```css
/* Cores */
--primary: #e63946        /* Vermelho principal */
--primary-light: #ff6b6b  /* Vermelho claro */
--dark: #0d1117           /* Fundo mais escuro */
--dark-surface: #161b22   /* Superfície escura */
--dark-card: #21262d      /* Card de fundo */
--light: #8f9fa           /* Texto claro */
--text-muted: #8b949e     /* Texto secundário */

/* Tipografia */
Font Principal: 'Outfit', sans-serif
Font Alternativa: 'Space Grotesk', sans-serif

/* Espaçamento */
Padding Card: 24px
Gap interno: 20px
Margin logo: 2rem

/* Bordas */
Border Radius Card: 24px
Border Radius Album: 16px
Border Radius Visualizer: 10px

/* Sombras */
Card Shadow: 0 8px 32px rgba(0, 0, 0, 0.4)
Album Shadow: 0 4px 20px rgba(0, 0, 0, 0.4)
Button Shadow: 0 4px 20px rgba(230, 57, 70, 0.5)
```

### Componentes Visuais

#### Player Card

```
┌────────────────────────────────────────────────┐
│                                                │
│  ┌──────────┐  ┌────────────────────────────┐ │
│  │          │  │ TOCANDO AGORA              │ │
│  │  ALBUM   │  │ Nome da Música             │ │
│  │  COVER   │  │ Nome da Rádio              │ │
│  │          │  │                            │ │
│  │  180px   │  │ ▂▃▅▇█▇▅▃▂▃▅▇█▇▅▃▂▃▅▇█▇▅▃▂ │ │
│  │          │  │     VISUALIZER             │ │
│  └──────────┘  └────────────────────────────┘ │
│                                                │
│  ┌──────────────────────────────────────────┐ │
│  │   ▶      🔊──────────     ● Ao Vivo      │ │
│  │  Play    Volume          Status          │ │
│  └──────────────────────────────────────────┘ │
│                                                │
└────────────────────────────────────────────────┘
```

---

## 🔌 Integrações

### 1. Streaming de Áudio

| Propriedade | Valor |
|-------------|-------|
| URL | `https://r16.ciclano.io/proxy/northshoppingsobral/stream` |
| Protocolo | HTTP (convertido para HTTPS) |
| Formato | MP3/AAC |
| Codec | Automático (navegador) |

### 2. API de Metadados

| Propriedade | Valor |
|-------------|-------|
| Base URL | `https://r16.ciclano.io:2199` |
| Endpoint | `/rpc/northshoppingsobral/streaminfo.get` |
| Método | GET |
| Formato | JSON |
| Fallback | JSONP |

### 3. Last.fm API

| Propriedade | Valor |
|-------------|-------|
| Base URL | `https://ws.audioscrobbler.com/2.0/` |
| Métodos | `track.getInfo`, `artist.getInfo` |
| Autenticação | API Key |
| Formato | JSON |

---

## 🖥️ Configuração do Servidor

### Apache (.htaccess)

```apache
# Forçar HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Desabilitar cache para conteúdo dinâmico
<IfModule mod_headers.c>
    <FilesMatch "\.(html|htm|js)$">
        Header set Cache-Control "no-cache, no-store, must-revalidate"
        Header set Pragma "no-cache"
        Header set Expires "0"
    </FilesMatch>
</IfModule>
```

### Requisitos do Servidor

- Suporte a HTTPS (SSL/TLS)
- Módulo Apache `mod_rewrite` habilitado
- Módulo Apache `mod_headers` habilitado
- Acesso aos arquivos estáticos

---

## 📱 Responsividade

### Breakpoints

```css
/* Desktop - Padrão */
/* Largura > 600px */
.player-main-row { flex-direction: row; }
.album-cover-wrapper { width: 180px; height: 180px; }

/* Tablet */
@media (max-width: 600px) {
  .player-main-row { flex-direction: column; }
  .album-cover-wrapper { width: 160px; height: 160px; }
}

/* Mobile */
@media (max-width: 480px) {
  .album-cover-wrapper { width: 140px; height: 140px; }
  .play-btn { width: 50px; height: 50px; }
}
```

### Layout por Dispositivo

```
DESKTOP (> 600px):
┌─────────────────────────────────────┐
│  ┌─────────┐  ┌──────────────────┐  │
│  │ Album   │  │ Track Info       │  │
│  │ 180x180 │  │ Visualizer       │  │
│  └─────────┘  └──────────────────┘  │
│  ┌─────────────────────────────────┐│
│  │        Controls                 ││
│  └─────────────────────────────────┘│
└─────────────────────────────────────┘

TABLET/MOBILE (≤ 600px):
┌─────────────────────┐
│    ┌───────────┐    │
│    │  Album    │    │
│    │  160x160  │    │
│    └───────────┘    │
│    Track Info       │
│    Visualizer       │
│    Controls         │
└─────────────────────┘
```

---

## ⚡ Performance

### Otimizações Implementadas

1. **Preconnect para Google Fonts**
   ```html
   <link rel="preconnect" href="https://fonts.googleapis.com">
   <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
   ```

2. **Audio Preload Desabilitado**
   ```html
   <audio preload="none">
   ```
   - Reduz uso de banda inicial
   - Só carrega quando usuário clica play

3. **Cache-Busting em APIs**
   ```javascript
   const apiUrl = `...?_cache=${Date.now()}`;
   ```
   - Evita cache de metadados desatualizados

4. **CSS Variables**
   - Reutilização de valores
   - Manutenção simplificada

### Métricas Esperadas

| Métrica | Valor Alvo |
|---------|------------|
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 2s |
| Total Size (sem áudio) | < 2MB |

---

## 🔒 Segurança

### Medidas Implementadas

1. **HTTPS Obrigatório**
   - Redirecionamento automático via .htaccess

2. **Sem Dados Sensíveis no Frontend**
   - API Key do Last.fm é pública (rate-limited)

3. **Sanitização Implícita**
   - Texto de música inserido via `textContent`
   - Imagens de fontes confiáveis (Last.fm)

### Considerações

- A API Key do Last.fm está exposta no código
- Para produção, considerar proxy backend para ocultar a key
- Streaming de áudio é público (sem autenticação)

---

## 🧪 Testes

### Cenários de Teste Manual

| Cenário | Ação | Resultado Esperado |
|---------|------|-------------------|
| Play inicial | Clicar no botão play | Áudio inicia, visualizador anima |
| Visualizador Real | Servidor com CORS | Barras reagem às frequências do áudio |
| Visualizador Fallback | Servidor sem CORS | Barras simulam movimento |
| Pause | Clicar no botão pause | Áudio para, visualizador para |
| Volume | Arrastar slider | Volume muda proporcionalmente |
| Música longa | Título > container | Efeito marquee ativa |
| Sem capa | Música sem imagem no Last.fm | Placeholder visível |
| Offline | Desconectar internet | Status mostra "Erro" |
| Reconexão | Reconectar internet | Player retoma |

---

## 📦 Dependências

### Externas

| Dependência | Versão | Propósito |
|-------------|--------|-----------|
| Google Fonts (Outfit) | - | Tipografia principal |
| Google Fonts (Space Grotesk) | - | Tipografia alternativa |

### APIs

| API | Uso | Rate Limit |
|-----|-----|------------|
| Last.fm | Capas de álbum | 5 req/s |
| Metadata API | Info da música | Desconhecido |
| Web Audio API | Análise de frequência | N/A (local) |

---

## 🎵 Sistema de Visualização de Áudio

### Arquitetura do Visualizador

O sistema de visualização utiliza uma abordagem híbrida que prioriza análise real de áudio:

```
┌─────────────────────────────────────────────────────────────────┐
│                    SISTEMA DE VISUALIZAÇÃO                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                  startVisualizer()                        │   │
│  │                    (Ponto de Entrada)                     │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │               initRealVisualizer()                        │   │
│  │         Tenta inicializar Web Audio API                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│              ┌───────────────┴───────────────┐                  │
│              │                               │                   │
│              ▼                               ▼                   │
│  ┌────────────────────┐         ┌────────────────────┐         │
│  │  CORS Suportado    │         │  CORS Bloqueado    │         │
│  │  (Sucesso)         │         │  (Falha)           │         │
│  └────────────────────┘         └────────────────────┘         │
│              │                               │                   │
│              ▼                               ▼                   │
│  ┌────────────────────┐         ┌────────────────────┐         │
│  │ drawRealVisualizer │         │startFallbackVisual │         │
│  │   (Tempo Real)     │         │    (Simulado)      │         │
│  └────────────────────┘         └────────────────────┘         │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Web Audio API Pipeline

Quando o CORS é suportado pelo servidor de streaming:

```
<audio> ──► MediaElementSource ──► AnalyserNode ──► Speakers
                    │
                    ▼
            Frequency Data Array
            (Uint8Array[32])
                    │
                    ▼
            Mapeamento para
            24 barras CSS
```

### Configuração do AnalyserNode

```javascript
analyser.fftSize = 64;                    // 32 bins de frequência
analyser.smoothingTimeConstant = 0.75;    // Suavização (0-1)
analyser.minDecibels = -90;               // Limite mínimo
analyser.maxDecibels = -10;               // Limite máximo
```

### Requisitos de CORS

Para análise de áudio real, o servidor de streaming deve:

1. Retornar header `Access-Control-Allow-Origin: *` (ou domínio específico)
2. O elemento `<audio>` deve ter `crossorigin="anonymous"`

**Exemplo de configuração correta:**
```html
<audio crossorigin="anonymous" src="https://stream-server/audio">
```

**Se CORS não for suportado:**
- O sistema detecta automaticamente a falha
- Fallback para visualização simulada é ativado
- Mensagem no console: `"Using fallback visualizer (CORS not supported)"`

---

## 🚀 Deploy

### Requisitos

1. Servidor web Apache com:
   - mod_rewrite
   - mod_headers
   - SSL/HTTPS

2. Upload dos arquivos:
   - index.html
   - .htaccess
   - assets/ (pasta completa)

### Passos

1. Configure SSL no servidor
2. Faça upload dos arquivos
3. Verifique se .htaccess está ativo
4. Teste o acesso HTTPS
5. Verifique funcionamento do player
