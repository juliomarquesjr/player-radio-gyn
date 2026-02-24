/**
 * RadioGyn - Audio Player Module
 * Handles audio playback control and events
 */

import { CONFIG } from './config.js';
import { DOM } from './dom-elements.js';

/**
 * Audio Player - Controls audio playback
 */
export const AudioPlayer = {
  // Callbacks
  _onPlaying: null,
  _onPause: null,
  _onWaiting: null,
  _onCanPlay: null,
  _onError: null,
  _onStalled: null,

  /**
   * Initialize the audio player
   * @param {Object} callbacks - Event callbacks
   * @param {Function} [callbacks.onPlaying] - Called when audio starts playing
   * @param {Function} [callbacks.onPause] - Called when audio is paused
   * @param {Function} [callbacks.onWaiting] - Called when audio is buffering
   * @param {Function} [callbacks.onCanPlay] - Called when audio can play
   * @param {Function} [callbacks.onError] - Called on audio error
   * @param {Function} [callbacks.onStalled] - Called when audio is stalled
   */
  init(callbacks = {}) {
    // Store callbacks
    this._onPlaying = callbacks.onPlaying;
    this._onPause = callbacks.onPause;
    this._onWaiting = callbacks.onWaiting;
    this._onCanPlay = callbacks.onCanPlay;
    this._onError = callbacks.onError;
    this._onStalled = callbacks.onStalled;

    // Set initial volume
    DOM.audio.volume = CONFIG.audio.defaultVolume;
    DOM.volumeSlider.value = CONFIG.audio.defaultVolume;

    // Setup event listeners
    this._setupEventListeners();
  },

  /**
   * Setup audio event listeners
   * @private
   */
  _setupEventListeners() {
    // Play button click
    DOM.playBtn.addEventListener('click', () => this.togglePlay());

    // Volume slider change
    DOM.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));

    // Audio events
    DOM.audio.addEventListener('playing', () => this._onPlaying?.());
    DOM.audio.addEventListener('waiting', () => this._onWaiting?.());
    DOM.audio.addEventListener('pause', () => this._onPause?.());
    DOM.audio.addEventListener('error', () => this._onError?.());
    DOM.audio.addEventListener('canplay', () => this._onCanPlay?.());
    DOM.audio.addEventListener('stalled', () => this._onStalled?.());
  },

  /**
   * Toggle play/pause
   */
  togglePlay() {
    if (DOM.audio.paused) {
      DOM.audio.play().catch(this._handlePlayError);
    } else {
      DOM.audio.pause();
    }
  },

  /**
   * Set volume level
   * @param {number} value - Volume value (0-1)
   */
  setVolume(value) {
    DOM.audio.volume = value;
  },

  /**
   * Handle play errors
   * @param {Error} error - Error object
   * @private
   */
  _handlePlayError(error) {
    console.error('Play error:', error);
  },

  /**
   * Check if audio is currently playing
   * @returns {boolean} True if playing
   */
  isPlaying() {
    return !DOM.audio.paused;
  },

  /**
   * Check if audio is paused
   * @returns {boolean} True if paused
   */
  isPaused() {
    return DOM.audio.paused;
  }
};
