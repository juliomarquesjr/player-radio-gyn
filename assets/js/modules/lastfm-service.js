/**
 * RadioGyn - Last.fm Service Module
 * Handles communication with Last.fm API for album art
 */

import { CONFIG } from './config.js';

/**
 * Hash da imagem "estrela cinza" que o Last.fm devolve quando não tem arte.
 * Desde 2019 a API não serve mais fotos de artista, então artist.getInfo
 * retorna sempre esse placeholder — precisa ser descartado.
 */
const LASTFM_PLACEHOLDER_HASH = '2a96cbd8b46e442fc41c2b86b821562f';

/**
 * Verifica se a URL é uma imagem real e não o placeholder do Last.fm
 * @param {string} url - URL da imagem
 * @returns {boolean}
 */
function isRealImage(url) {
  return Boolean(url) && !url.includes(LASTFM_PLACEHOLDER_HASH);
}

/**
 * Extrai a maior imagem disponível de um array de imagens do Last.fm
 * @param {Array} images - Array no formato [{ '#text': url, size: '...' }]
 * @returns {string|null} URL da maior imagem válida ou null
 */
function pickLargestImage(images) {
  if (!Array.isArray(images)) return null;

  const preferredOrder = ['extralarge', 'large', 'medium', 'small'];

  for (const size of preferredOrder) {
    const match = images.find(img => img.size === size && isRealImage(img['#text']));
    if (match) return match['#text'];
  }

  // Fallback: qualquer imagem válida do array
  const any = images.find(img => isRealImage(img['#text']));
  return any ? any['#text'] : null;
}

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
        artist,
        track,
        autocorrect: '1',
        format: 'json'
      });

      const response = await fetch(`${CONFIG.lastfm.apiUrl}?${params}`);
      if (!response.ok) return null;

      const data = await response.json();
      if (data.error) return null;

      return pickLargestImage(data.track?.album?.image);

    } catch (e) {
      console.warn('Last.fm API error:', e);
      return null;
    }
  },

  /**
   * Fetch album art searching the Last.fm album database (fallback mais tolerante)
   * @param {string} artist - Artist name
   * @param {string} track - Track name
   * @returns {Promise<string|null>} Image URL or null if not found
   */
  async searchAlbumArt(artist, track) {
    if (!artist && !track) return null;

    try {
      const params = new URLSearchParams({
        method: 'album.search',
        api_key: CONFIG.lastfm.apiKey,
        album: [artist, track].filter(Boolean).join(' '),
        limit: '1',
        format: 'json'
      });

      const response = await fetch(`${CONFIG.lastfm.apiUrl}?${params}`);
      if (!response.ok) return null;

      const data = await response.json();
      const album = data.results?.albummatches?.album?.[0];

      return album ? pickLargestImage(album.image) : null;

    } catch (e) {
      console.warn('Last.fm album search error:', e);
      return null;
    }
  }
};
