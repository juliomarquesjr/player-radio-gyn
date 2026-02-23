/**
 * RadioGyn - Audio Player JavaScript
 */

(function() {
  'use strict';

  // DOM Elements
  const audio = document.getElementById('radioAudio');
  const playBtn = document.getElementById('playBtn');
  const volumeSlider = document.getElementById('volumeSlider');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const playerCard = document.getElementById('player');

  // State
  let currentVolume = 0.8;
  let audioContext = null;
  let analyser = null;
  let sourceNode = null;
  let animationId = null;
  let visualizerMode = 'fallback';
  let visualizerAttempted = false;
  let metadataInterval = null;

  // Initialize
  function init() {
    audio.volume = currentVolume;
    volumeSlider.value = currentVolume;
    
    // Event Listeners
    playBtn.addEventListener('click', togglePlay);
    volumeSlider.addEventListener('input', handleVolumeChange);
    
    // Audio Events
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('stalled', onStalled);
    
    // Start fetching metadata immediately
    fetchMetadata();
  }

  // Fetch metadata from API
  async function fetchMetadata() {
    const apiUrl = 'https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get';
    
    try {
      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Metadata response:', data);
        
        // Response structure: { type: "result", data: [{ title: "...", song: "..." }] }
        if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
          const info = data.data[0];
          
          // Update track title (song) - e.g., "HEART - ALONE"
          if (info.song) {
            trackTitle.textContent = info.song;
            console.log('Song updated:', info.song);
          }
          
          // Update radio title - e.g., "Radio GYN"
          if (info.title) {
            trackArtist.textContent = info.title;
            console.log('Title updated:', info.title);
          }
        }
      } else {
        console.warn('Response not OK:', response.status);
      }
    } catch (e) {
      console.warn('Metadata fetch error:', e);
      // Try fallback method using JSONP
      fetchMetadataJSONP();
    }
  }

  // Fallback JSONP method for CORS issues
  function fetchMetadataJSONP() {
    const callbackName = 'jsonpCallback_' + Date.now();
    const apiUrl = `https://r16.ciclano.io:2199/rpc/northshoppingsobral/streaminfo.get?callback=${callbackName}`;
    
    window[callbackName] = function(data) {
      console.log('JSONP response:', data);
      
      // Response structure: { type: "result", data: [{ title: "...", song: "..." }] }
      if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
        const info = data.data[0];
        
        if (info.song) {
          trackTitle.textContent = info.song;
        }
        if (info.title) {
          trackArtist.textContent = info.title;
        }
      }
      
      delete window[callbackName];
      document.body.removeChild(script);
    };
    
    const script = document.createElement('script');
    script.src = apiUrl;
    script.onerror = function() {
      console.warn('JSONP request failed');
      delete window[callbackName];
      document.body.removeChild(script);
    };
    document.body.appendChild(script);
  }

  // Setup metadata polling
  function setupMetadataPolling() {
    if (metadataInterval) return;
    
    // Fetch every 10 seconds
    metadataInterval = setInterval(fetchMetadata, 10000);
  }

  // Toggle Play/Pause
  function togglePlay() {
    if (audio.paused) {
      audio.play().catch(handlePlayError);
    } else {
      audio.pause();
    }
  }

  // Handle Play Error
  function handlePlayError(error) {
    console.error('Play error:', error);
    updateStatus('error', 'Erro');
  }

  // Handle Volume
  function handleVolumeChange(e) {
    audio.volume = e.target.value;
  }

  // Update Status
  function updateStatus(status, text) {
    statusDot.className = 'status-dot ' + status;
    statusText.textContent = text;
  }

  // Visualizer Functions
  function startVisualizer() {
    startFallbackVisualizer();
  }

  function startFallbackVisualizer() {
    const spectrumBars = document.querySelectorAll('.spectrum-bar');
    
    let time = 0;
    const randomOffsets = Array.from({ length: spectrumBars.length }, () => Math.random() * Math.PI * 2);
    
    function draw() {
      animationId = requestAnimationFrame(draw);
      time += 0.08;
      
      spectrumBars.forEach((bar, index) => {
        const offset = randomOffsets[index];
        const baseHeight = 0.3 + 0.4 * Math.sin(time * 1.5 + offset);
        const variation = 0.2 * Math.sin(time * 3 + offset * 2);
        const height = Math.max(4, (baseHeight + variation) * 54);
        
        bar.style.height = height + 'px';
        
        if (height > 20) {
          bar.classList.add('active');
        } else {
          bar.classList.remove('active');
        }
        
        if (height > 45) {
          bar.classList.add('peak');
          setTimeout(() => bar.classList.remove('peak'), 100);
        }
      });
    }
    
    draw();
  }

  function stopVisualizer() {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
    
    document.querySelectorAll('.spectrum-bar').forEach(bar => {
      bar.classList.remove('active', 'peak');
      bar.style.height = '4px';
    });
  }

  // Event Handlers
  function onPlaying() {
    playerCard.classList.add('playing');
    updateStatus('online', 'Ao Vivo');
    startVisualizer();
    setupMetadataPolling();
  }

  function onPause() {
    playerCard.classList.remove('playing');
    updateStatus('', 'Pausado');
    stopVisualizer();
  }

  function onWaiting() {
    updateStatus('connecting', 'Carregando...');
  }

  function onCanPlay() {
    if (audio.paused) {
      updateStatus('', 'Pronto');
    }
  }

  function onError() {
    playerCard.classList.remove('playing');
    updateStatus('', 'Erro');
    stopVisualizer();
  }

  function onStalled() {
    updateStatus('connecting', 'Carregando...');
  }

  // Start
  init();

})();
