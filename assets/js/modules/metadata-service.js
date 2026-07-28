/**
 * RadioGyn - Metadata Service Module
 * Handles fetching and polling stream metadata
 */

import { CONFIG } from './config.js';
import { getCacheBuster } from '../utils/helpers.js';

/**
 * Metadata Service - Manages stream metadata fetching
 */
export const MetadataService = {
  // Private state
  _interval: null,
  _lastSong: '',

  /**
   * Callback for metadata updates
   * @type {Function|null}
   */
  onUpdate: null,

  /**
   * Fetch metadata from stream API
   * @returns {Promise<Object|null>} Metadata object or null on error
   */
  async fetchMetadata() {
    const apiUrl = `${CONFIG.stream.metadataUrl}?_cache=${getCacheBuster()}`;

    try {
      const response = await fetch(apiUrl);

      if (response.ok) {
        const data = await response.json();
        console.log('Metadata response:', data);

        // Response structure: { type: "result", data: [{ title: "...", song: "..." }] }
        if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
          return data.data[0];
        }
      } else {
        console.warn('Response not OK:', response.status);
      }
    } catch (e) {
      console.warn('Metadata fetch error:', e);
      // Try fallback method using JSONP
      return this._fetchMetadataJSONP();
    }

    return null;
  },

  /**
   * Fallback JSONP method for CORS issues
   * @returns {Promise<Object|null>} Metadata object or null on error
   */
  _fetchMetadataJSONP() {
    return new Promise((resolve) => {
      const callbackName = 'jsonpCallback_' + Date.now();
      const apiUrl = `${CONFIG.stream.metadataUrl}?callback=${callbackName}`;
      let settled = false;

      const cleanup = () => {
        delete window[callbackName];
        if (script.parentNode) {
          document.body.removeChild(script);
        }
      };

      window[callbackName] = (data) => {
        settled = true;
        console.log('JSONP response:', data);

        // Response structure: { type: "result", data: [{ title: "...", song: "..." }] }
        if (data && data.data && Array.isArray(data.data) && data.data.length > 0) {
          resolve(data.data[0]);
        } else {
          resolve(null);
        }

        cleanup();
      };

      const script = document.createElement('script');
      script.src = apiUrl;
      script.onerror = () => {
        settled = true;
        console.warn('JSONP request failed');
        cleanup();
        resolve(null);
      };
      document.body.appendChild(script);

      setTimeout(() => {
        if (!settled) {
          console.warn('JSONP request timed out');
          cleanup();
          resolve(null);
        }
      }, 5000);
    });
  },

  /**
   * Start polling for metadata updates
   * @param {Function} callback - Callback function for metadata updates
   */
  startPolling(callback) {
    if (this._interval) return;

    this.onUpdate = callback;

    // Fetch immediately
    this._fetchAndNotify();

    // Then poll at interval
    this._interval = setInterval(() => {
      this._fetchAndNotify();
    }, CONFIG.stream.metadataPollingInterval);
  },

  /**
   * Stop polling for metadata
   */
  stopPolling() {
    if (this._interval) {
      clearInterval(this._interval);
      this._interval = null;
    }
    this.onUpdate = null;
  },

  /**
   * Fetch metadata and notify callback
   * @private
   */
  async _fetchAndNotify() {
    const metadata = await this.fetchMetadata();

    if (metadata && this.onUpdate) {
      // Check if song changed
      const songChanged = metadata.song !== this._lastSong;
      
      if (songChanged) {
        this._lastSong = metadata.song || '';
      }

      this.onUpdate({
        song: metadata.song,
        title: metadata.title,
        // O stream às vezes já entrega artista/faixa separados e a capa
        track: metadata.track || null,
        songChanged
      });
    }
  },

  /**
   * Get last known song
   * @returns {string} Last song string
   */
  getLastSong() {
    return this._lastSong;
  }
};
