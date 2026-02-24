/**
 * RadioGyn - DOM Elements Module
 * Centralizes all DOM element references
 */

/**
 * Cache of DOM elements used throughout the application
 */
export const DOM = {
  // Audio element
  audio: document.getElementById('radioAudio'),

  // Controls
  playBtn: document.getElementById('playBtn'),
  volumeSlider: document.getElementById('volumeSlider'),

  // Status
  statusDot: document.getElementById('statusDot'),
  statusText: document.getElementById('statusText'),

  // Track info
  trackTitle: document.getElementById('trackTitle'),
  trackArtist: document.getElementById('trackArtist'),

  // Player card
  playerCard: document.getElementById('player'),

  // Album cover
  albumCover: document.getElementById('albumCover'),
  albumPlaceholder: document.getElementById('albumPlaceholder'),

  /**
   * Get all spectrum bar elements
   * @returns {NodeList} List of spectrum bar elements
   */
  getSpectrumBars() {
    return document.querySelectorAll('.spectrum-bar');
  }
};

/**
 * Validate that all required DOM elements exist
 * @returns {boolean} True if all elements are found
 */
export function validateDOMElements() {
  const requiredElements = [
    'audio', 'playBtn', 'volumeSlider', 'statusDot', 
    'statusText', 'trackTitle', 'trackArtist', 'playerCard',
    'albumCover', 'albumPlaceholder'
  ];

  for (const key of requiredElements) {
    if (!DOM[key]) {
      console.error(`Required DOM element not found: ${key}`);
      return false;
    }
  }

  return true;
}
