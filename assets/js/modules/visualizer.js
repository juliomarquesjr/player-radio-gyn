/**
 * RadioGyn - Visualizer Module
 * Handles audio visualization with Web Audio API or fallback animation
 */

import { CONFIG } from './config.js';
import { DOM } from './dom-elements.js';

/**
 * Visualizer - Audio visualization with Web Audio API
 */
export const Visualizer = {
  // Private state
  _audioContext: null,
  _analyser: null,
  _sourceNode: null,
  _animationId: null,
  _mode: 'fallback',
  _attempted: false,
  _previousBarHeights: [],

  /**
   * Start the visualizer
   * Tries real audio analysis first, falls back to simulated animation
   */
  start() {
    this._initRealVisualizer().then(success => {
      if (success) {
        console.log('Using real audio visualizer');
        this._mode = 'real';
        this._drawRealVisualizer();
      } else {
        console.log('Using fallback visualizer (CORS not supported or Web Audio unavailable)');
        this._mode = 'fallback';
        this._startFallbackVisualizer();
      }
    });
  },

  /**
   * Stop the visualizer
   */
  stop() {
    if (this._animationId) {
      cancelAnimationFrame(this._animationId);
      this._animationId = null;
    }

    // Reset smoothing array
    this._previousBarHeights = [];

    // Reset all bars
    DOM.getSpectrumBars().forEach(bar => {
      bar.classList.remove('active', 'peak');
      bar.style.height = '4px';
    });
  },

  /**
   * Initialize Web Audio API for real audio analysis
   * @returns {Promise<boolean>} True if initialization successful
   */
  async _initRealVisualizer() {
    // Don't try again if already attempted
    if (this._attempted) {
      return this._mode === 'real';
    }
    this._attempted = true;

    try {
      // Create AudioContext
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        console.warn('Web Audio API not supported');
        return false;
      }

      this._audioContext = new AudioContextClass();

      // Create MediaElementSource from audio element
      this._sourceNode = this._audioContext.createMediaElementSource(DOM.audio);

      // Create AnalyserNode
      this._analyser = this._audioContext.createAnalyser();
      this._analyser.fftSize = CONFIG.visualizer.fftSize;
      this._analyser.smoothingTimeConstant = CONFIG.visualizer.smoothingTimeConstant;
      this._analyser.minDecibels = CONFIG.visualizer.minDecibels;
      this._analyser.maxDecibels = CONFIG.visualizer.maxDecibels;

      // Connect: source -> analyser -> destination (speakers)
      this._sourceNode.connect(this._analyser);
      this._analyser.connect(this._audioContext.destination);

      // Initialize smoothing array
      const spectrumBars = DOM.getSpectrumBars();
      this._previousBarHeights = Array.from({ length: spectrumBars.length }, () => 4);

      return true;
    } catch (e) {
      console.warn('Failed to initialize real audio visualizer:', e.message);

      // Clean up on failure
      if (this._audioContext) {
        this._audioContext.close().catch(() => {});
        this._audioContext = null;
      }
      this._analyser = null;
      this._sourceNode = null;

      return false;
    }
  },

  /**
   * Draw visualizer based on real audio frequency data
   */
  _drawRealVisualizer() {
    if (!this._analyser || this._mode !== 'real') {
      return;
    }

    const spectrumBars = DOM.getSpectrumBars();
    const bufferLength = this._analyser.frequencyBinCount; // 32 bins
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      if (this._mode !== 'real') return;

      this._animationId = requestAnimationFrame(draw);

      // Get frequency data
      this._analyser.getByteFrequencyData(dataArray);

      spectrumBars.forEach((bar, index) => {
        // Map bar index to frequency bin (24 bars to 32 bins)
        const freqIndex = Math.floor(index * bufferLength / spectrumBars.length);
        const value = dataArray[freqIndex];

        // Convert to height (0-54px range)
        // Apply logarithmic scaling for better visual representation
        const normalizedValue = value / 255;
        const scaledValue = Math.pow(normalizedValue, 0.8); // Slight boost for lower values
        const targetHeight = Math.max(CONFIG.visualizer.minHeight, scaledValue * CONFIG.visualizer.maxHeight);

        // Apply smoothing for natural movement
        const previousHeight = this._previousBarHeights[index];
        const smoothedHeight = previousHeight * 0.5 + targetHeight * 0.5;
        this._previousBarHeights[index] = smoothedHeight;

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
    };

    draw();
  },

  /**
   * Start fallback visualizer (simulated animation)
   */
  _startFallbackVisualizer() {
    const spectrumBars = DOM.getSpectrumBars();

    let time = 0;
    const randomOffsets = Array.from(
      { length: spectrumBars.length }, 
      () => Math.random() * Math.PI * 2
    );

    const draw = () => {
      this._animationId = requestAnimationFrame(draw);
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
    };

    draw();
  },

  /**
   * Get current visualizer mode
   * @returns {string} 'real' or 'fallback'
   */
  getMode() {
    return this._mode;
  }
};
