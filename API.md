# Documentação de APIs - RadioGyn

Este documento descreve todas as APIs externas utilizadas pelo projeto RadioGyn.

---

## 📋 Índice

1. [Streaming de Áudio](#1-streaming-de-áudio)
2. [API de Metadados da Rádio](#2-api-de-metadados-da-rádio)
3. [Last.fm API](#3-lastfm-api)
4. [Tratamento de Erros](#4-tratamento-de-erros)
5. [Exemplos de Código](#5-exemplos-de-código)

---

## 1. Streaming de Áudio

### Descrição

Endpoint para streaming de áudio da rádio online.

### Especificações

| Propriedade | Valor |
|-------------|-------|
| **URL** | `https://r16.ciclano.io/proxy/northshoppingsobral/stream` |
| **Método** | GET |
| **Protocolo** | HTTP (redirecionado para HTTPS) |
| **Formato** | MP3 / AAC |
| **Content-Type** | `audio/mpeg` ou `audio/aac` |

### Uso no HTML

```html
<audio id="radioAudio" preload="none" src="https://r16.ciclano.io/proxy/northshoppingsobral/stream"></audio>
```

### Uso via JavaScript

```javascript
const audio = document.getElementById('radioAudio');

// Iniciar reprodução
audio.play().catch(error => {
  console.error('Erro ao reproduzir:', error);
});

// Pausar reprodução
audio.pause();

// Controlar volume
audio.volume = 0.8; // 0.0 a 1.0
```

### Eventos do Elemento Audio

| Evento | Descrição | Uso no Projeto |
|--------|-----------|----------------|
| `playing` | Áudio começou a tocar | Inicia visualizador, atualiza status |
| `pause` | Áudio foi pausado | Para visualizador, atualiza status |
| `waiting` | Buffering | Mostra status "Carregando..." |
| `canplay` | Pronto para tocar | Mostra status "Pronto" |
| `error` | Erro de reprodução | Mostra status "Erro" |
| `stalled` | Conexão interrompida | Mostra status "Carregando..." |

### Exemplo de Event Listeners

```javascript
audio.addEventListener('playing', () => {
  console.log('Áudio tocando');
  playerCard.classList.add('playing');
  updateStatus('online', 'Ao Vivo');
  startVisualizer();
});

audio.addEventListener('pause', () => {
  console.log('Áudio pausado');
  playerCard.classList.remove('playing');
  updateStatus('', 'Pausado');
  stopVisualizer();
});

audio.addEventListener('error', (e) => {
  console.error('Erro de áudio:', e);
  updateStatus('', 'Erro');
});
```

---

## 2. API de Metadados da Rádio

### Descrição

API que retorna informações sobre a música atual tocando na rádio.

### Especificações

| Propriedade | Valor |
|-------------|-------|
| **URL Base** | `https://r16.ciclano.io:2199` |
| **Endpoint** | `/rpc/northshoppingsobral/streaminfo.get` |
| **Método** | GET |
| **Formato** | JSON |
| **Porta** | 2199 (HTTPS) |

### Request

```http
GET /rpc/northshoppingsobral/streaminfo.get HTTP/1.1
Host: r16.ciclano.io:2199
Accept: application/json
Cache-Control: no-cache
```

### Parâmetros de Query

| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `_cache` | number | Timestamp para evitar cache (opcional) |
| `callback` | string | Nome da função para JSONP (fallback) |

### Response (Sucesso)

```json
{
  "type": "result",
  "data": [
    {
      "title": "Radio GYN",
      "song": "Artista - Nome da Música",
      "listeners": 150,
      "bitrate": 128
    }
  ]
}
```

### Campos da Response

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `type` | string | Tipo de resposta (sempre "result") |
| `data` | array | Array com informações do stream |
| `data[].title` | string | Nome da rádio |
| `data[].song` | string | "Artista - Música" no formato string |
| `data[].listeners` | number | Número de ouvintes (opcional) |
| `data[].bitrate` | number | Taxa de bits em kbps (opcional) |

### Exemplo de Requisição (JavaScript)

```javascript
async function fetchMetadata() {
  const apiUrl = `https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get?_cache=${Date.now()}`;
  
  try {
    const response = await fetch(apiUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Accept': 'application/json',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      
      if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
        const info = data.data[0];
        console.log('Música:', info.song);
        console.log('Rádio:', info.title);
      }
    }
  } catch (error) {
    console.error('Erro ao buscar metadados:', error);
    // Fallback para JSONP
    fetchMetadataJSONP();
  }
}
```

### Fallback JSONP

Para casos onde CORS bloqueia a requisição:

```javascript
function fetchMetadataJSONP() {
  const callbackName = 'jsonpCallback_' + Date.now();
  const apiUrl = `https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get?callback=${callbackName}`;
  
  // Define callback global
  window[callbackName] = function(data) {
    console.log('Dados recebidos via JSONP:', data);
    // Processar dados...
    
    // Limpar
    delete window[callbackName];
    document.body.removeChild(script);
  };
  
  // Criar script tag
  const script = document.createElement('script');
  script.src = apiUrl;
  script.onerror = function() {
    console.error('JSONP falhou');
    delete window[callbackName];
    document.body.removeChild(script);
  };
  
  document.body.appendChild(script);
}
```

### Polling de Metadados

```javascript
// Buscar metadados a cada 10 segundos
function setupMetadataPolling() {
  if (metadataInterval) return;
  
  metadataInterval = setInterval(fetchMetadata, 10000);
}

// Parar polling
function stopMetadataPolling() {
  if (metadataInterval) {
    clearInterval(metadataInterval);
    metadataInterval = null;
  }
}
```

---

## 3. Last.fm API

### Descrição

API do Last.fm para buscar informações de músicas e artistas, incluindo capas de álbum.

### Especificações

| Propriedade | Valor |
|-------------|-------|
| **URL Base** | `https://ws.audioscrobbler.com/2.0/` |
| **Método HTTP** | GET |
| **Formato** | JSON |
| **Autenticação** | API Key |

### Configuração no Projeto

```javascript
const LASTFM_API_KEY = 'd2503c29f575ba50da115544ae9353a6';
const LASTFM_API_URL = 'https://ws.audioscrobbler.com/2.0/';
```

### Métodos Utilizados

#### 3.1 track.getInfo

Busca informações de uma música específica.

**Parâmetros:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `method` | string | Sim | `track.getInfo` |
| `api_key` | string | Sim | Chave da API |
| `artist` | string | Sim | Nome do artista |
| `track` | string | Sim | Nome da música |
| `format` | string | Sim | `json` |

**Request:**

```http
GET /2.0/?method=track.getInfo&api_key=YOUR_KEY&artist=Coldplay&track=Yellow&format=json HTTP/1.1
Host: ws.audioscrobbler.com
```

**Response:**

```json
{
  "track": {
    "name": "Yellow",
    "mbid": "abc123",
    "url": "https://www.last.fm/music/Coldplay/_/Yellow",
    "artist": {
      "name": "Coldplay",
      "mbid": "cc197bad-dc9c-440d-a5b5-d52ba2e14234",
      "url": "https://www.last.fm/music/Coldplay"
    },
    "album": {
      "artist": "Coldplay",
      "title": "Parachutes",
      "mbid": "def456",
      "url": "https://www.last.fm/music/Coldplay/Parachutes",
      "image": [
        {
          "#text": "https://lastfm.freetls.fastly.net/i/u/34s/abc.jpg",
          "size": "small"
        },
        {
          "#text": "https://lastfm.freetls.fastly.net/i/u/64s/abc.jpg",
          "size": "medium"
        },
        {
          "#text": "https://lastfm.freetls.fastly.net/i/u/174s/abc.jpg",
          "size": "large"
        },
        {
          "#text": "https://lastfm.freetls.fastly.net/i/u/300x300/abc.jpg",
          "size": "extralarge"
        }
      ]
    },
    "duration": "269000",
    "listeners": "1234567",
    "playcount": "9876543"
  }
}
```

**Tamanhos de Imagem:**

| Índice | Size | Dimensões |
|--------|------|-----------|
| 0 | small | 34x34 px |
| 1 | medium | 64x64 px |
| 2 | large | 174x174 px |
| 3 | extralarge | 300x300 px |

**Exemplo de Código:**

```javascript
async function fetchAlbumArt(artist, track) {
  const params = new URLSearchParams({
    method: 'track.getInfo',
    api_key: LASTFM_API_KEY,
    artist: artist,
    track: track,
    format: 'json',
    _cache: Date.now()
  });
  
  const response = await fetch(`${LASTFM_API_URL}?${params}`, {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
  
  if (response.ok) {
    const data = await response.json();
    
    if (data.track && data.track.album && data.track.album.image) {
      const images = data.track.album.image;
      // Pegar a maior imagem (extralarge)
      const imageUrl = images[3]?.['#text'] || images[2]?.['#text'];
      
      if (imageUrl) {
        return imageUrl;
      }
    }
  }
  
  return null;
}
```

#### 3.2 artist.getInfo

Busca informações de um artista (usado como fallback).

**Parâmetros:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|-----------|------|-------------|-----------|
| `method` | string | Sim | `artist.getInfo` |
| `api_key` | string | Sim | Chave da API |
| `artist` | string | Sim | Nome do artista |
| `format` | string | Sim | `json` |

**Request:**

```http
GET /2.0/?method=artist.getInfo&api_key=YOUR_KEY&artist=Coldplay&format=json HTTP/1.1
Host: ws.audioscrobbler.com
```

**Response:**

```json
{
  "artist": {
    "name": "Coldplay",
    "mbid": "cc197bad-dc9c-440d-a5b5-d52ba2e14234",
    "url": "https://www.last.fm/music/Coldplay",
    "image": [
      {
        "#text": "https://lastfm.freetls.fastly.net/i/u/34s/abc.jpg",
        "size": "small"
      },
      {
        "#text": "https://lastfm.freetls.fastly.net/i/u/64s/abc.jpg",
        "size": "medium"
      },
      {
        "#text": "https://lastfm.freetls.fastly.net/i/u/174s/abc.jpg",
        "size": "large"
      },
      {
        "#text": "https://lastfm.freetls.fastly.net/i/u/300x300/abc.jpg",
        "size": "extralarge"
      }
    ],
    "streamable": "0",
    "ontour": "1",
    "stats": {
      "listeners": "4567890",
      "playcount": "123456789"
    }
  }
}
```

**Exemplo de Código:**

```javascript
async function fetchArtistImage(artist) {
  const params = new URLSearchParams({
    method: 'artist.getInfo',
    api_key: LASTFM_API_KEY,
    artist: artist,
    format: 'json',
    _cache: Date.now()
  });
  
  const response = await fetch(`${LASTFM_API_URL}?${params}`, {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate'
    }
  });
  
  if (response.ok) {
    const data = await response.json();
    
    if (data.artist && data.artist.image) {
      const images = data.artist.image;
      const imageUrl = images[3]?.['#text'] || images[2]?.['#text'];
      
      if (imageUrl) {
        return imageUrl;
      }
    }
  }
  
  return null;
}
```

### Rate Limits

| Tipo | Limite |
|------|--------|
| Requisições por segundo | 5 |
| Requisições por dia | Ilimitado (prático) |

### Tratamento de Erros

```json
{
  "error": 6,
  "message": "Track not found",
  "links": []
}
```

**Códigos de Erro:**

| Código | Mensagem | Descrição |
|--------|----------|-----------|
| 2 | Invalid service | Serviço inválido |
| 3 | Invalid method | Método inválido |
| 4 | Authentication failed | Falha na autenticação |
| 5 | Invalid format | Formato inválido |
| 6 | Invalid parameters | Parâmetros inválidos |
| 7 | Invalid resource | Recurso não encontrado |
| 8 | Operation failed | Falha na operação |
| 9 | Invalid session key | Sessão inválida |
| 10 | Invalid API key | Chave de API inválida |
| 11 | Service offline | Serviço offline |
| 12 | Subscribers only | Apenas assinantes |
| 13 | Invalid method signature | Assinatura inválida |
| 14 | Unauthorized token | Token não autorizado |
| 15 | Token expired | Token expirado |
| 16 | Temporarily unavailable | Serviço temporariamente indisponível |

---

## 4. Tratamento de Erros

### Estratégia de Fallback

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUXO DE FALLBACK                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. fetchMetadata()                                          │
│     │                                                        │
│     ├── Sucesso ──> Processar dados                          │
│     │                                                        │
│     └── Erro ──> fetchMetadataJSONP()                        │
│                   │                                          │
│                   ├── Sucesso ──> Processar dados             │
│                   │                                          │
│                   └── Erro ──> Manter dados anteriores       │
│                                                              │
│  2. fetchAlbumArt(artist, track)                             │
│     │                                                        │
│     ├── Sucesso ──> Mostrar capa                             │
│     │                                                        │
│     └── Erro ──> fetchArtistImage(artist)                    │
│                   │                                          │
│                   ├── Sucesso ──> Mostrar imagem artista     │
│                   │                                          │
│                   └── Erro ──> showPlaceholder()             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### Função de Tratamento de Erros

```javascript
function handleAPIError(error, context) {
  console.warn(`[${context}] Erro:`, error);
  
  switch (context) {
    case 'metadata':
      // Tentar JSONP como fallback
      fetchMetadataJSONP();
      break;
      
    case 'albumArt':
      // Tentar imagem do artista
      fetchArtistImage(currentArtist);
      break;
      
    case 'artistImage':
      // Mostrar placeholder
      showPlaceholder();
      break;
      
    default:
      console.error('Erro desconhecido:', error);
  }
}
```

---

## 5. Exemplos de Código

### Fluxo Completo de Atualização de Música

```javascript
// Estado
let lastSong = '';

// Função principal
async function updateCurrentSong() {
  try {
    // 1. Buscar metadados
    const metadata = await fetchMetadata();
    
    if (!metadata || !metadata.song) {
      console.log('Nenhuma informação de música disponível');
      return;
    }
    
    // 2. Verificar se a música mudou
    if (metadata.song === lastSong) {
      console.log('Música não mudou');
      return;
    }
    
    lastSong = metadata.song;
    
    // 3. Atualizar UI
    updateTrackTitle(metadata.song);
    trackArtist.textContent = metadata.title || 'RadioGyn FM';
    
    // 4. Parsear artista e música
    const { artist, track } = parseSongInfo(metadata.song);
    
    if (!artist || !track) {
      showPlaceholder();
      return;
    }
    
    // 5. Buscar capa do álbum
    const albumArt = await fetchAlbumArt(artist, track);
    
    if (albumArt) {
      updateAlbumCover(albumArt);
    } else {
      // 6. Fallback: imagem do artista
      const artistImage = await fetchArtistImage(artist);
      
      if (artistImage) {
        updateAlbumCover(artistImage);
      } else {
        showPlaceholder();
      }
    }
    
  } catch (error) {
    console.error('Erro ao atualizar música:', error);
  }
}

// Parser de música
function parseSongInfo(songString) {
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

// Atualizar capa
function updateAlbumCover(imageUrl) {
  const cacheBustedUrl = imageUrl.includes('?') 
    ? `${imageUrl}&_cache=${Date.now()}` 
    : `${imageUrl}?_cache=${Date.now()}`;
  
  albumCover.src = cacheBustedUrl;
  albumCover.onload = () => {
    albumCover.classList.add('visible');
    albumPlaceholder.classList.add('hidden');
  };
  albumCover.onerror = () => {
    showPlaceholder();
  };
}

// Mostrar placeholder
function showPlaceholder() {
  albumCover.classList.remove('visible');
  albumPlaceholder.classList.remove('hidden');
}
```

### Configuração de Polling

```javascript
let metadataInterval = null;

function startMetadataPolling() {
  // Buscar imediatamente
  updateCurrentSong();
  
  // Configurar intervalo
  if (!metadataInterval) {
    metadataInterval = setInterval(updateCurrentSong, 10000); // 10 segundos
  }
}

function stopMetadataPolling() {
  if (metadataInterval) {
    clearInterval(metadataInterval);
    metadataInterval = null;
  }
}

// Iniciar quando o áudio começar
audio.addEventListener('playing', startMetadataPolling);

// Parar quando pausar (opcional)
// audio.addEventListener('pause', stopMetadataPolling);
```

---

## 📚 Referências

- [Last.fm API Documentation](https://www.last.fm/api)
- [MDN - HTML Audio Element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/audio)
- [MDN - Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [MDN - Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
