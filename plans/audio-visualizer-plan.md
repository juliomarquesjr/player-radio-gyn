# Plano de Implementação: Visualizador de Áudio Real

## Análise da Situação Atual

### Implementação Atual
O visualizador atual em [`main.js`](assets/js/main.js:355-387) usa uma **simulação fake**:

```javascript
function startFallbackVisualizer() {
    // Usa Math.sin() com offsets aleatórios
    // NÃO analisa áudio real
    const baseHeight = 0.3 + 0.4 * Math.sin(time * 1.5 + offset);
}
```

### Variáveis Já Declaradas (Não Utilizadas)
O código já possui variáveis preparadas para Web Audio API:
- `audioContext` - linha 26
- `analyser` - linha 27  
- `sourceNode` - linha 28
- `visualizerMode` - linha 30
- `visualizerAttempted` - linha 31

Isso indica que a intenção de implementar visualização real já existia.

---

## Solução Proposta: Web Audio API

### Arquitetura

```mermaid
flowchart TD
    A[Audio Element] --> B[AudioContext]
    B --> C[MediaElementAudioSourceNode]
    C --> D[AnalyserNode]
    D --> E[Frequency Data Array]
    E --> F[Atualizar Barras CSS]
    
    G{CORS Suportado?} -->|Sim| A
    G -->|Não| H[Fallback Visualizer]
    
    style A fill:#e63946,color:#fff
    style D fill:#10b981,color:#fff
    style F fill:#3b82f6,color:#fff
    style H fill:#f59e0b,color:#fff
```

### Componentes Necessários

#### 1. AudioContext
O contexto de áudio principal que gerencia todo o processamento.

#### 2. AnalyserNode
Fornece dados de frequência em tempo real usando FFT (Fast Fourier Transform).

#### 3. MediaElementAudioSourceNode
Conecta o elemento `<audio>` HTML ao grafo de processamento de áudio.

---

## Desafio Principal: CORS

### O Problema
Para que a Web Audio API possa analisar dados de áudio de um stream externo, o servidor DEVE:
1. Enviar header `Access-Control-Allow-Origin`
2. O elemento `<audio>` deve ter `crossorigin="anonymous"`

### Fonte de Áudio Atual
```html
<audio id="radioAudio" src="https://r16.ciclano.io/proxy/northshoppingsobral/stream">
```

### Estratégia de Mitigação

```mermaid
flowchart LR
    A[Tentar Web Audio API] --> B{CORS OK?}
    B -->|Sim| C[Usar AnalyserNode]
    B -->|Não| D[Usar Fallback Simulado]
    C --> E[Visualização Real]
    D --> F[Visualização Decorativa]
```

---

## Plano de Implementação

### Etapa 1: Adicionar Atributo CORS no HTML
**Arquivo:** [`index.html`](index.html:91)

```html
<!-- Antes -->
<audio id="radioAudio" preload="none" src="...">

<!-- Depois -->
<audio id="radioAudio" preload="none" crossorigin="anonymous" src="...">
```

### Etapa 2: Implementar Função de Inicialização do AudioContext
**Arquivo:** [`assets/js/main.js`](assets/js/main.js)

Criar função `initRealVisualizer()`:
1. Criar AudioContext
2. Criar MediaElementAudioSourceNode
3. Criar AnalyserNode com configurações apropriadas
4. Conectar os nós: source → analyser → destination
5. Tratar erros de CORS graciosamente

### Etapa 3: Implementar Função de Análise de Frequência
Criar função `drawRealVisualizer()`:
1. Obter dados de frequência do AnalyserNode
2. Mapear frequências para as 24 barras
3. Aplicar suavização para movimento natural
4. Atualizar CSS das barras

### Etapa 4: Implementar Sistema Híbrido
Modificar `startVisualizer()`:
1. Tentar inicializar visualizador real
2. Se falhar (CORS), usar fallback
3. Manter estado em `visualizerMode`

### Etapa 5: Ajustes de CSS (Opcional)
**Arquivo:** [`assets/css/styles.css`](assets/css/styles.css:229-265)

Possíveis ajustes:
- Transições mais suaves para resposta de áudio real
- Cores dinâmicas baseadas em intensidade

---

## Detalhes Técnicos

### Configuração do AnalyserNode
```javascript
analyser.fftSize = 64;           // 32 bins de frequência
analyser.smoothingTimeConstant = 0.8;  // Suavização
analyser.minDecibels = -90;
analyser.maxDecibels = -10;
```

### Mapeamento de Frequências
Com `fftSize = 64`, teremos 32 bins de frequência. Precisamos mapear para 24 barras:

```javascript
const bufferLength = analyser.frequencyBinCount; // 32
const dataArray = new Uint8Array(bufferLength);
analyser.getByteFrequencyData(dataArray);

// Mapear 32 bins para 24 barras
// Agrupar bins adjacentes ou usar interpolação
```

### Suavização do Movimento
Para evitar movimentos bruscos:
```javascript
// Manter histórico de valores
previousValues[index] = previousValues[index] * 0.7 + currentValue * 0.3;
```

---

## Estrutura de Código Proposta

```javascript
// Novas funções a implementar

async function initRealVisualizer() {
    // 1. Verificar se já foi tentado
    if (visualizerAttempted) return false;
    visualizerAttempted = true;
    
    // 2. Criar AudioContext
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // 3. Criar source node
        sourceNode = audioContext.createMediaElementSource(audio);
        
        // 4. Criar analyser
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.8;
        
        // 5. Conectar: source → analyser → destination
        sourceNode.connect(analyser);
        analyser.connect(audioContext.destination);
        
        visualizerMode = 'real';
        return true;
    } catch (e) {
        console.warn('Web Audio API não disponível:', e);
        return false;
    }
}

function drawRealVisualizer() {
    if (!analyser) return;
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);
    
    const spectrumBars = document.querySelectorAll('.spectrum-bar');
    
    spectrumBars.forEach((bar, index) => {
        // Mapear índice da barra para bin de frequência
        const freqIndex = Math.floor(index * bufferLength / spectrumBars.length);
        const value = dataArray[freqIndex];
        
        // Converter para altura (0-54px)
        const height = Math.max(4, (value / 255) * 54);
        
        // Aplicar suavização
        const currentHeight = parseFloat(bar.style.height) || 4;
        const smoothedHeight = currentHeight * 0.6 + height * 0.4;
        
        bar.style.height = smoothedHeight + 'px';
        
        // Classes de estado
        if (smoothedHeight > 20) bar.classList.add('active');
        else bar.classList.remove('active');
        
        if (smoothedHeight > 45) bar.classList.add('peak');
        else bar.classList.remove('peak');
    });
    
    animationId = requestAnimationFrame(drawRealVisualizer);
}

function startVisualizer() {
    // Tentar visualizador real primeiro
    initRealVisualizer().then(success => {
        if (success && visualizerMode === 'real') {
            drawRealVisualizer();
        } else {
            startFallbackVisualizer();
        }
    });
}
```

---

## Riscos e Mitigações

| Risco | Probabilidade | Mitigação |
|-------|---------------|-----------|
| CORS não suportado pelo servidor | Alta | Sistema híbrido com fallback |
| AudioContext bloqueado pelo navegador | Média | Inicialização após interação do usuário |
| Performance em dispositivos antigos | Baixa | Usar fftSize baixo (64) |
| Latência do stream | Alta | Aceitável para visualização |

---

## Testes Necessários

1. **Teste de CORS**: Verificar se o servidor de streaming suporta CORS
2. **Teste de Fallback**: Simular falha de CORS e verificar fallback
3. **Teste de Performance**: Verificar FPS em dispositivos diversos
4. **Teste de Responsividade**: Verificar em diferentes tamanhos de tela

---

## Próximos Passos

1. **Verificar suporte CORS** do servidor de streaming
2. Implementar código em modo Code
3. Testar em ambiente real
4. Ajustar parâmetros conforme necessário

---

## Referências

- [Web Audio API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [AnalyserNode - MDN](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode)
- [CORS e AudioContext](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)
