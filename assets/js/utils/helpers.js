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
