/**
 * RadioGyn - Audio Player JavaScript
 */

(function() {
  'use strict';

  // Last.fm API Configuration
  const LASTFM_API_KEY = 'd2503c29f575ba50da115544ae9353a6';
  const LASTFM_API_URL = 'https://ws.audioscrobbler.com/2.0/';

  // DOM Elements
  const audio = document.getElementById('radioAudio');
  const playBtn = document.getElementById('playBtn');
  const volumeSlider = document.getElementById('volumeSlider');
  const statusDot = document.getElementById('statusDot');
  const statusText = document.getElementById('statusText');
  const trackTitle = document.getElementById('trackTitle');
  const trackArtist = document.getElementById('trackArtist');
  const playerCard = document.getElementById('player');
  const albumCover = document.getElementById('albumCover');
  const albumPlaceholder = document.getElementById('albumPlaceholder');

  // State
  let currentVolume = 0.8;
  let audioContext = null;
  let analyser = null;
  let sourceNode = null;
  let animationId = null;
  let visualizerMode = 'fallback';
  let visualizerAttempted = false;
  let metadataInterval = null;
  let lastSong = '';
  let previousBarHeights = []; // For smoothing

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

  // Fetch album art from Last.fm
  async function fetchAlbumArt(artist, track) {
    if (!artist || !track) return;
    
    try {
      const params = new URLSearchParams({
        method: 'track.getInfo',
        api_key: LASTFM_API_KEY,
        artist: artist,
        track: track,
        format: 'json',
        _cache: Date.now() // Cache-busting parameter
      });
      
      const response = await fetch(`${LASTFM_API_URL}?${params}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Last.fm response:', data);
        
        if (data.track && data.track.album && data.track.album.image) {
          // Get the largest image (index 3 is usually 'extralarge')
          const images = data.track.album.image;
          const imageUrl = images[3]?.['#text'] || images[2]?.['#text'] || images[1]?.['#text'] || images[0]?.['#text'];
          
          if (imageUrl) {
            updateAlbumCover(imageUrl);
            return;
          }
        }
      }
      
      // Fallback: try artist.getInfo for artist image
      await fetchArtistImage(artist);
      
    } catch (e) {
      console.warn('Last.fm API error:', e);
      // Fallback to artist image
      await fetchArtistImage(artist);
    }
  }

  // Fallback: Fetch artist image from Last.fm
  async function fetchArtistImage(artist) {
    if (!artist) return;
    
    try {
      const params = new URLSearchParams({
        method: 'artist.getInfo',
        api_key: LASTFM_API_KEY,
        artist: artist,
        format: 'json',
        _cache: Date.now() // Cache-busting parameter
      });
      
      const response = await fetch(`${LASTFM_API_URL}?${params}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.artist && data.artist.image) {
          const images = data.artist.image;
          const imageUrl = images[3]?.['#text'] || images[2]?.['#text'] || images[1]?.['#text'] || images[0]?.['#text'];
          
          if (imageUrl) {
            updateAlbumCover(imageUrl);
            return;
          }
        }
      }
    } catch (e) {
      console.warn('Last.fm artist API error:', e);
    }
    
    // No image found, show placeholder
    showPlaceholder();
  }

  // Update album cover image
  function updateAlbumCover(imageUrl) {
    if (!imageUrl) {
      showPlaceholder();
      return;
    }
    
    // Add cache-busting parameter to image URL
    const cacheBustedUrl = imageUrl.includes('?') 
      ? `${imageUrl}&_cache=${Date.now()}` 
      : `${imageUrl}?_cache=${Date.now()}`;
    
    albumCover.src = cacheBustedUrl;
    albumCover.onload = function() {
      albumCover.classList.add('visible');
      albumPlaceholder.classList.add('hidden');
    };
    albumCover.onerror = function() {
      showPlaceholder();
    };
  }

  // Show placeholder
  function showPlaceholder() {
    albumCover.classList.remove('visible');
    albumPlaceholder.classList.remove('hidden');
  }

  // Update track title with marquee effect if needed
  function updateTrackTitle(text) {
    trackTitle.textContent = text;
    trackTitle.classList.remove('marquee');
    trackTitle.style.removeProperty('--scroll-distance');
    
    // Check if text overflows after a brief delay to allow DOM update
    requestAnimationFrame(() => {
      const wrapper = trackTitle.parentElement;
      const isOverflowing = trackTitle.scrollWidth > wrapper.clientWidth;
      
      if (isOverflowing) {
        // Calculate the exact scroll distance needed
        const scrollDistance = trackTitle.scrollWidth - wrapper.clientWidth;
        trackTitle.style.setProperty('--scroll-distance', `-${scrollDistance}px`);
        trackTitle.classList.add('marquee');
      }
    });
  }

  // Parse song string to extract artist and track
  function parseSongInfo(songString) {
    if (!songString) return { artist: null, track: null };
    
    // Common formats: "Artist - Track" or "Artist - Track (feat. X)"
    const parts = songString.split(' - ');
    
    if (parts.length >= 2) {
      return {
        artist: parts[0].trim(),
        track: parts.slice(1).join(' - ').trim()
      };
    }
    
    // If no separator found, treat whole string as track
    return { artist: null, track: songString };
  }

  // Fetch metadata from API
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
        console.log('Metadata response:', data);
        
        // Response structure: { type: "result", data: [{ title: "...", song: "..." }] }
        if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
          const info = data.data[0];
          
          // Update track title (song) - e.g., "HEART - ALONE"
          if (info.song) {
            updateTrackTitle(info.song);
            console.log('Song updated:', info.song);
            
            // Fetch album art if song changed
            if (info.song !== lastSong) {
              lastSong = info.song;
              const { artist, track } = parseSongInfo(info.song);
              console.log('Parsed:', { artist, track });
              
              if (artist && track) {
                fetchAlbumArt(artist, track);
              } else {
                showPlaceholder();
              }
            }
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
          updateTrackTitle(info.song);
          
          // Fetch album art if song changed
          if (info.song !== lastSong) {
            lastSong = info.song;
            const { artist, track } = parseSongInfo(info.song);
            
            if (artist && track) {
              fetchAlbumArt(artist, track);
            } else {
              showPlaceholder();
            }
          }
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
    // Try to initialize real audio visualizer first
    initRealVisualizer().then(success => {
      if (success) {
        console.log('Using real audio visualizer');
        visualizerMode = 'real';
        drawRealVisualizer();
      } else {
        console.log('Using fallback visualizer (CORS not supported or Web Audio unavailable)');
        visualizerMode = 'fallback';
        startFallbackVisualizer();
      }
    });
  }

  // Initialize Web Audio API for real audio analysis
  async function initRealVisualizer() {
    // Don't try again if already attempted
    if (visualizerAttempted) {
      return visualizerMode === 'real';
    }
    visualizerAttempted = true;

    try {
      // Create AudioContext
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported');
        return false;
      }

      audioContext = new AudioContextClass();

      // Create MediaElementSource from audio element
      sourceNode = audioContext.createMediaElementSource(audio);

      // Create AnalyserNode
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 64; // 32 frequency bins
      analyser.smoothingTimeConstant = 0.75; // Smooth transitions
      analyser.minDecibels = -90;
      analyser.maxDecibels = -10;

      // Connect: source -> analyser -> destination (speakers)
      sourceNode.connect(analyser);
      analyser.connect(audioContext.destination);

      // Initialize smoothing array
      const spectrumBars = document.querySelectorAll('.spectrum-bar');
      previousBarHeights = Array.from({ length: spectrumBars.length }, () => 4);

      return true;
    } catch (e) {
      console.warn('Failed to initialize real audio visualizer:', e.message);
      
      // Clean up on failure
      if (audioContext) {
        audioContext.close().catch(() => {});
        audioContext = null;
      }
      analyser = null;
      sourceNode = null;
      
      return false;
    }
  }

  // Draw visualizer based on real audio frequency data
  function drawRealVisualizer() {
    if (!analyser || visualizerMode !== 'real') {
      return;
    }

    const spectrumBars = document.querySelectorAll('.spectrum-bar');
    const bufferLength = analyser.frequencyBinCount; // 32 bins
    const dataArray = new Uint8Array(bufferLength);

    function draw() {
      if (visualizerMode !== 'real') return;
      
      animationId = requestAnimationFrame(draw);
      
      // Get frequency data
      analyser.getByteFrequencyData(dataArray);
      
      spectrumBars.forEach((bar, index) => {
        // Map bar index to frequency bin (24 bars to 32 bins)
        const freqIndex = Math.floor(index * bufferLength / spectrumBars.length);
        const value = dataArray[freqIndex];
        
        // Convert to height (0-54px range)
        // Apply logarithmic scaling for better visual representation
        const normalizedValue = value / 255;
        const scaledValue = Math.pow(normalizedValue, 0.8); // Slight boost for lower values
        const targetHeight = Math.max(4, scaledValue * 54);
        
        // Apply smoothing for natural movement
        const previousHeight = previousBarHeights[index];
        const smoothedHeight = previousHeight * 0.5 + targetHeight * 0.5;
        previousBarHeights[index] = smoothedHeight;
        
        bar.style.height = smoothedHeight + 'px';
        
        // Update visual states
        if (smoothedHeight > 20) {
          bar.classList.add('active');
        } else {
          bar.classList.remove('active');
        }
        
        if (smoothedHeight > 45) {
          bar.classList.add('peak');
          setTimeout(() => bar.classList.remove('peak'), 100);
        }
      });
    }
    
    draw();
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
    
    // Reset smoothing array
    previousBarHeights = [];
    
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
