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

  // Update Track Info
  function updateTrackInfo(title) {
    if (title && title !== 'StreamTitle') {
      const parts = title.split(' - ');
      if (parts.length > 1) {
        trackArtist.textContent = parts[0].trim();
        trackTitle.textContent = parts.slice(1).join(' - ').trim();
      } else {
        trackTitle.textContent = title;
      }
    }
  }

  // Event Handlers
  function onPlaying() {
    playerCard.classList.add('playing');
    updateStatus('online', 'Ao Vivo');
    setupMetadataPolling();
  }

  function onPause() {
    playerCard.classList.remove('playing');
    updateStatus('', 'Pausado');
  }

  function onWaiting() {
    updateStatus('connecting', 'Carregando...');
  }

  function onCanPlay() {
    if (audio.paused) {
      updateStatus('', 'Pausado');
    }
  }

  function onError() {
    playerCard.classList.remove('playing');
    updateStatus('', 'Erro');
  }

  function onStalled() {
    updateStatus('connecting', 'Carregando...');
  }

  // Metadata Polling
  let metadataInterval;
  
  function setupMetadataPolling() {
    if (metadataInterval) return;
    
    let lastTitle = '';
    const baseUrl = 'http://r16.ciclano.io:10114';
    
    metadataInterval = setInterval(async () => {
      if (audio.paused) return;
      
      try {
        const response = await fetch(baseUrl + '/7.html');
        if (response.ok) {
          const text = await response.text();
          const match = text.match(/<body>([^<]+)<\/body>/);
          if (match) {
            const title = match[1].split(',').slice(1).join(',').trim();
            if (title && title !== lastTitle && title !== 'StreamTitle') {
              lastTitle = title;
              updateTrackInfo(title);
            }
          }
        }
      } catch (e) {
        // Ignore errors
      }
    }, 5000);
  }

  // Start
  init();

})();
