/**
 * RadioGyn - UI Controller Module
 * Handles all UI updates and visual changes
 */

import { DOM } from './dom-elements.js';

/**
 * UI Controller - Manages all visual updates
 */
export const UIController = {
  /**
   * Update album cover image
   * @param {string|null} imageUrl - Image URL or null to show placeholder
   */
  updateAlbumCover(imageUrl) {
    if (!imageUrl) {
      this.showPlaceholder();
      return;
    }

    // Handlers antes do src: uma imagem em cache pode disparar o load de imediato
    DOM.albumCover.onload = () => {
      DOM.albumCover.classList.add('visible');
      DOM.albumPlaceholder.classList.add('hidden');
    };
    DOM.albumCover.onerror = () => {
      this.showPlaceholder();
    };

    // Sem cache-busting: a URL já muda a cada música e o parâmetro extra
    // só forçaria o CDN a reenviar a mesma imagem
    DOM.albumCover.src = imageUrl;
  },

  /**
   * Show album cover placeholder
   */
  showPlaceholder() {
    DOM.albumCover.classList.remove('visible');
    DOM.albumPlaceholder.classList.remove('hidden');
  },

  /**
   * Update track title with marquee effect if needed
   * @param {string} text - Track title text
   */
  updateTrackTitle(text) {
    DOM.trackTitle.textContent = text;
    DOM.trackTitle.classList.remove('marquee');
    DOM.trackTitle.style.removeProperty('--scroll-distance');

    // Check if text overflows after a brief delay to allow DOM update
    requestAnimationFrame(() => {
      const wrapper = DOM.trackTitle.parentElement;
      const isOverflowing = DOM.trackTitle.scrollWidth > wrapper.clientWidth;

      if (isOverflowing) {
        // Calculate the exact scroll distance needed
        const scrollDistance = DOM.trackTitle.scrollWidth - wrapper.clientWidth;
        DOM.trackTitle.style.setProperty('--scroll-distance', `-${scrollDistance}px`);
        DOM.trackTitle.classList.add('marquee');
      }
    });
  },

  /**
   * Update player status indicator
   * @param {string} status - Status class ('online', 'connecting', 'error', '')
   * @param {string} text - Status text to display
   */
  updateStatus(status, text) {
    DOM.statusDot.className = 'status-dot ' + status;
    DOM.statusText.textContent = text;
  },

  /**
   * Set playing state on player card
   * @param {boolean} isPlaying - Whether audio is playing
   */
  setPlayingState(isPlaying) {
    if (isPlaying) {
      DOM.playerCard.classList.add('playing');
    } else {
      DOM.playerCard.classList.remove('playing');
    }
  },

  /**
   * Update track artist/radio name
   * @param {string} text - Artist/radio name
   */
  updateTrackArtist(text) {
    DOM.trackArtist.textContent = text;
  }
};
