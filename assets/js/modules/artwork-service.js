/**
 * RadioGyn - Artwork Service Module
 * Orquestra as fontes de capa, tentando da mais precisa para a mais tolerante.
 */

import { LastFmService } from './lastfm-service.js';
import { ITunesService } from './itunes-service.js';
import { cleanArtistName, cleanTrackName } from '../utils/helpers.js';

/** Capas já resolvidas nesta sessão, evitando refetch a cada polling */
const cache = new Map();

/**
 * Imagens genéricas que o servidor de stream devolve quando não há capa
 * @param {string} url
 * @returns {boolean}
 */
function isStreamPlaceholder(url) {
  return !url || /nocover|no-cover|default|placeholder/i.test(url);
}

export const ArtworkService = {
  /**
   * Resolve a capa de uma faixa consultando as fontes em ordem de precisão
   * @param {Object} params
   * @param {string} params.artist - Nome do artista
   * @param {string} params.track - Nome da faixa
   * @param {string} [params.streamImageUrl] - Capa enviada pelo próprio stream
   * @returns {Promise<string|null>} URL da capa ou null
   */
  async resolve({ artist, track, streamImageUrl }) {
    const cleanArtist = cleanArtistName(artist);
    const cleanTrack = cleanTrackName(track);
    const cacheKey = `${cleanArtist}|${cleanTrack}`.toLowerCase();

    if (cache.has(cacheKey)) {
      return cache.get(cacheKey);
    }

    // A capa do próprio stream é a mais confiável quando existe de verdade
    if (!isStreamPlaceholder(streamImageUrl)) {
      cache.set(cacheKey, streamImageUrl);
      return streamImageUrl;
    }

    const attempts = [
      // Nomes limpos casam melhor que os brutos vindos da automação
      () => LastFmService.fetchAlbumArt(cleanArtist, cleanTrack),
      () => ITunesService.fetchAlbumArt(cleanArtist, cleanTrack),
      // Nomes brutos ajudam quando a limpeza removeu algo significativo
      () => (cleanTrack !== track ? ITunesService.fetchAlbumArt(artist, track) : null),
      () => LastFmService.searchAlbumArt(cleanArtist, cleanTrack)
    ];

    for (const attempt of attempts) {
      const imageUrl = await attempt();
      if (imageUrl) {
        cache.set(cacheKey, imageUrl);
        return imageUrl;
      }
    }

    cache.set(cacheKey, null);
    return null;
  }
};
