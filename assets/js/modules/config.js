/**
 * RadioGyn - Configuration Module
 * Centralizes all application configuration
 */

export const CONFIG = {
  // Last.fm API Configuration
  lastfm: {
    apiKey: 'd2503c29f575ba50da115544ae9353a6',
    apiUrl: 'https://ws.audioscrobbler.com/2.0/'
  },

  // iTunes Search API (fonte alternativa de capas, sem chave)
  itunes: {
    apiUrl: 'https://itunes.apple.com/search',
    artworkSize: '600x600'
  },

  // Stream Metadata Configuration
  stream: {
    metadataUrl: 'https://r16.ciclano.io/rpc/northshoppingsobral/streaminfo.get',
    metadataPollingInterval: 10000 // 10 seconds
  },

  // Audio Player Configuration
  audio: {
    defaultVolume: 0.8
  },

  // Visualizer Configuration
  visualizer: {
    fftSize: 64,
    smoothingTimeConstant: 0.75,
    minDecibels: -90,
    maxDecibels: -10,
    minHeight: 4,
    maxHeight: 54
  }
};
