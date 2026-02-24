/**
 * RadioGyn - Last.fm Service Module
 * Handles communication with Last.fm API for album art
 */

import { CONFIG } from './config.js';
import { addCacheBuster } from '../utils/helpers.js';

/**
 * Last.fm API Service
 */
export const LastFmService = {
  /**
   * Fetch album art from Last.fm
   * @param {string} artist - Artist name
   * @param {string} track - Track name
   * @returns {Promise<string|null>} Image URL or null if not found
   */
  async fetchAlbumArt(artist, track) {
    if (!artist || !track) return null;

    try {
      const params = new URLSearchParams({
        method: 'track.getInfo',
        api_key: CONFIG.lastfm.apiKey,
        artist: artist,
        track: track,
        format: 'json',
        _cache: Date.now()
      });

      const response = await fetch(`${CONFIG.lastfm.apiUrl}?${params}`, {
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
          const imageUrl = images[3]?.['#text'] || 
                          images[2]?.['#text'] || 
                          images[1]?.['#text'] || 
                          images[0]?.['#text'];

          if (imageUrl) {
            return imageUrl;
          }
        }
      }

      // Fallback: try artist.getInfo for artist image
      return await this.fetchArtistImage(artist);

    } catch (e) {
      console.warn('Last.fm API error:', e);
      // Fallback to artist image
      return await this.fetchArtistImage(artist);
    }
  },

  /**
   * Fetch artist image from Last.fm (fallback)
   * @param {string} artist - Artist name
   * @returns {Promise<string|null>} Image URL or null if not found
   */
  async fetchArtistImage(artist) {
    if (!artist) return null;

    try {
      const params = new URLSearchParams({
        method: 'artist.getInfo',
        api_key: CONFIG.lastfm.apiKey,
        artist: artist,
        format: 'json',
        _cache: Date.now()
      });

      const response = await fetch(`${CONFIG.lastfm.apiUrl}?${params}`, {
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
          const imageUrl = images[3]?.['#text'] || 
                          images[2]?.['#text'] || 
                          images[1]?.['#text'] || 
                          images[0]?.['#text'];

          if (imageUrl) {
            return imageUrl;
          }
        }
      }
    } catch (e) {
      console.warn('Last.fm artist API error:', e);
    }

    return null;
  }
};
