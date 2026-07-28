/**
 * RadioGyn - iTunes Service Module
 * Fonte alternativa de capas — tolera nomes mal formatados vindos da
 * automação da rádio (CAIXA ALTA, apóstrofos removidos, sufixos)
 * que o Last.fm não consegue casar.
 */

import { CONFIG } from './config.js';

/**
 * Eleva a resolução da capa do iTunes (a API devolve 100x100 por padrão)
 * @param {string} url - URL do artwork
 * @returns {string} URL em alta resolução
 */
function upscaleArtwork(url) {
  return url.replace(/\/\d+x\d+bb\.(jpg|png)$/, `/${CONFIG.itunes.artworkSize}bb.$1`);
}

/**
 * iTunes Search API Service
 */
export const ITunesService = {
  /**
   * Busca a capa de uma música no catálogo do iTunes
   * @param {string} artist - Artist name
   * @param {string} track - Track name
   * @returns {Promise<string|null>} Image URL or null if not found
   */
  async fetchAlbumArt(artist, track) {
    const term = [artist, track].filter(Boolean).join(' ').trim();
    if (!term) return null;

    try {
      const params = new URLSearchParams({
        term,
        entity: 'song',
        limit: '1'
      });

      const response = await fetch(`${CONFIG.itunes.apiUrl}?${params}`);
      if (!response.ok) return null;

      const data = await response.json();
      const artwork = data.results?.[0]?.artworkUrl100;

      return artwork ? upscaleArtwork(artwork) : null;

    } catch (e) {
      console.warn('iTunes API error:', e);
      return null;
    }
  }
};
