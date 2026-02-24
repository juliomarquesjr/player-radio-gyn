# RadioGyn - Web Radio Player

![RadioGyn Logo](assets/img/logo.png)

## 📻 Sobre o Projeto

RadioGyn é um player web moderno para streaming de rádio online. O projeto consiste em uma interface elegante e responsiva que permite ouvir transmissões de rádio ao vivo, com visualização de espectro de áudio e exibição de informações da música atual.

### Características Principais

- **Player de Streaming**: Reprodução de áudio via streaming HTTP
- **Visualizador de Espectro Real**: Barras que reagem às frequências reais do áudio usando Web Audio API (com fallback para simulação se CORS não for suportado)
- **Metadados em Tempo Real**: Exibição do nome da música e artista atual
- **Capa do Álbum**: Busca automática de capas via API Last.fm
- **Design Responsivo**: Adaptável a desktop, tablet e mobile
- **Tema Escuro**: Interface moderna com gradientes e efeitos visuais

---

## 📁 Estrutura do Projeto

```
RadioGyn/
├── index.html              # Página principal
├── .htaccess               # Configuração do servidor Apache
├── README.md               # Este arquivo
├── AI_AGENT_GUIDE.md       # Guia para agentes de IA
├── ARCHITECTURE.md         # Documentação de arquitetura
├── API.md                  # Documentação de APIs
│
├── assets/
│   ├── css/
│   │   └── styles.css      # Estilos do projeto
│   │
│   ├── js/
│   │   └── main.js         # Lógica JavaScript do player
│   │
│   └── img/
│       ├── logo.png        # Logo principal
│       ├── icon.png        # Favicon
│       ├── fundo.png       # Imagem de fundo
│       └── logoabaixo.png  # Logo secundária
│
└── arquivos_base/
    ├── RADIO GYN LOGO.png
    ├── FUNDO SITE RADIO GYN.png
    ├── DE GOIANIA PARA O MUNDO!.png
    └── resultado.jpeg
```

---

## 🚀 Como Usar

### Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Servidor web com suporte a HTTPS (recomendado)

### Instalação

1. Clone ou baixe os arquivos do projeto
2. Coloque os arquivos em seu servidor web
3. Acesse `index.html` pelo navegador

### Desenvolvimento Local

Para testar localmente, você pode usar qualquer servidor HTTP simples:

```bash
# Python 3
python -m http.server 8000

# Node.js (com http-server instalado)
npx http-server

# PHP
php -S localhost:8000
```

---

## ⚙️ Configuração

### Alterar URL do Stream

No arquivo [`index.html`](index.html:91), modifique o atributo `src` do elemento `<audio>`:

```html
<audio id="radioAudio" preload="none" crossorigin="anonymous" src="SUA_URL_AQUI"></audio>
```

> **Nota**: O atributo `crossorigin="anonymous"` é necessário para que o visualizador de espectro possa analisar as frequências reais do áudio via Web Audio API. Se o servidor de streaming não suportar CORS, o visualizador usará automaticamente o modo de simulação.

### Alterar API de Metadados

No arquivo [`main.js`](assets/js/main.js:214), modifique a URL da API:

```javascript
const apiUrl = `SUA_API_URL?_cache=${Date.now()}`;
```

### Alterar API Key do Last.fm

No arquivo [`main.js`](assets/js/main.js:9), modifique a constante:

```javascript
const LASTFM_API_KEY = 'SUA_API_KEY';
```

---

## 🎨 Personalização

### Cores

As cores principais estão definidas como variáveis CSS em [`styles.css`](assets/css/styles.css:1):

```css
:root {
  --primary: #e63946;        /* Cor principal (vermelho) */
  --primary-light: #ff6b6b;  /* Cor principal clara */
  --dark: #0d1117;           /* Fundo escuro */
  --dark-surface: #161b22;   /* Superfície escura */
  --dark-card: #21262d;      /* Card escuro */
  --light: #f8f9fa;          /* Texto claro */
  --text-muted: #8b949e;     /* Texto secundário */
}
```

### Imagens

Substitua as imagens na pasta `assets/img/` mantendo os mesmos nomes ou atualize os caminhos no HTML/CSS.

---

## 📱 Responsividade

O projeto utiliza media queries para adaptação:

| Breakpoint | Largura | Comportamento |
|------------|---------|---------------|
| Desktop    | > 600px | Layout horizontal completo |
| Tablet     | ≤ 600px | Layout vertical, album menor |
| Mobile     | ≤ 480px | Layout compacto, elementos reduzidos |

---

## 🔧 Tecnologias Utilizadas

- **HTML5**: Estrutura semântica
- **CSS3**: Estilos modernos com variáveis, flexbox, gradientes
- **JavaScript ES6+**: Lógica do player, APIs, async/await
- **Last.fm API**: Busca de capas de álbum
- **Web Audio API**: Análise de frequência de áudio em tempo real para o visualizador

---

## 📋 APIs Externas

### Streaming de Áudio
- **URL**: `https://r16.ciclano.io/proxy/northshoppingsobral/stream`
- **Formato**: MP3/AAC via HTTP

### Metadados da Rádio
- **Endpoint**: `https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get`
- **Método**: GET
- **Resposta**: JSON com título da música e nome da rádio

### Last.fm API
- **Endpoint**: `https://ws.audioscrobbler.com/2.0/`
- **Métodos utilizados**: `track.getInfo`, `artist.getInfo`
- **Documentação**: [Last.fm API Docs](https://www.last.fm/api)

---

## 🛡️ Segurança

O arquivo `.htaccess` configura:

- **Forçar HTTPS**: Redirecionamento automático de HTTP para HTTPS
- **Desabilitar Cache**: Para conteúdo dinâmico (HTML, JS)

---

## 📄 Licença

Este projeto é proprietário. Todos os direitos reservados.

---

## 👥 Contato

Para mais informações sobre o projeto RadioGyn, entre em contato com a equipe de desenvolvimento.

---

## 📚 Documentação Adicional

- [Guia para Agentes de IA](AI_AGENT_GUIDE.md) - Instruções para treinamento de IA
- [Arquitetura](ARCHITECTURE.md) - Detalhes técnicos da arquitetura
- [APIs](API.md) - Documentação completa das APIs utilizadas
