/**
 * RadioGyn - Helper Utilities
 * Reusable utility functions
 */

/**
 * Parse song string to extract artist and track name
 * @param {string} songString - Song string in format "Artist - Track"
 * @returns {Object} Object with artist and track properties
 */
export function parseSongInfo(songString) {
  if (!songString) {
    return { artist: null, track: null };
  }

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

/**
 * Sufixos que as automações de rádio anexam ao nome da faixa e que
 * impedem o match nas APIs de capa (ex.: "ALONE (AO VIVO)").
 */
const TRACK_NOISE_PATTERNS = [
  /\s*[\(\[][^\)\]]*\b(ao vivo|live|acustico|acústico|remaster(ed)?|remix|vers[aã]o|clipe|v[ií]deo|oficial|official|audio|áudio|lyric[s]?|cover|radio edit|extended|bonus)\b[^\)\]]*[\)\]]/gi,
  /\s*[\(\[][^\)\]]*\b(feat\.?|ft\.?|part\.?|participa[cç][aã]o|com)\b[^\)\]]*[\)\]]/gi,
  /\s*-\s*(ao vivo|live|remaster(ed)?( \d{4})?|radio edit|single version).*$/i,
  /\s*\b(feat\.?|ft\.?|part\.?)\s+.*$/i
];

/**
 * Remove ruído do nome de uma faixa para melhorar o match nas APIs de capa
 * @param {string} track - Nome bruto da faixa
 * @returns {string} Nome limpo
 */
export function cleanTrackName(track) {
  if (!track) return '';

  let cleaned = track;
  TRACK_NOISE_PATTERNS.forEach(pattern => {
    cleaned = cleaned.replace(pattern, '');
  });

  return cleaned.replace(/\s{2,}/g, ' ').trim() || track.trim();
}

/**
 * Remove ruído do nome do artista (participações, separadores múltiplos)
 * @param {string} artist - Nome bruto do artista
 * @returns {string} Nome limpo
 */
export function cleanArtistName(artist) {
  if (!artist) return '';

  const cleaned = artist
    .replace(/\s*[\(\[][^\)\]]*[\)\]]/g, '')
    .replace(/\s*\b(feat\.?|ft\.?|part\.?)\s+.*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return cleaned || artist.trim();
}

/**
 * Add cache-busting parameter to URL
 * @param {string} url - Original URL
 * @returns {string} URL with cache-busting parameter
 */
export function addCacheBuster(url) {
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}_cache=${Date.now()}`;
}

/**
 * Create cache-busting timestamp
 * @returns {number} Current timestamp
 */
export function getCacheBuster() {
  return Date.now();
}

/**
 * Build URL with query parameters
 * @param {string} baseUrl - Base URL
 * @param {Object} params - Query parameters
 * @returns {string} Full URL with parameters
 */
export function buildUrl(baseUrl, params) {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });
  return url.toString();
}
