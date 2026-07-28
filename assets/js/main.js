/**
 * RadioGyn - Main Entry Point
 * Orchestrates all application modules
 */

import { validateDOMElements } from './modules/dom-elements.js';
import { AudioPlayer } from './modules/audio-player.js';
import { Visualizer } from './modules/visualizer.js';
import { MetadataService } from './modules/metadata-service.js';
import { ArtworkService } from './modules/artwork-service.js';
import { UIController } from './modules/ui-controller.js';
import { parseSongInfo } from './utils/helpers.js';

/**
 * Application initialization
 */
function init() {
  // Validate DOM elements exist
  if (!validateDOMElements()) {
    console.error('Failed to initialize: Missing DOM elements');
    return;
  }

  // Initialize audio player with event callbacks
  AudioPlayer.init({
    onPlaying: handlePlaying,
    onPause: handlePause,
    onWaiting: handleWaiting,
    onCanPlay: handleCanPlay,
    onError: handleError,
    onStalled: handleStalled
  });

  // Start metadata polling
  MetadataService.startPolling(handleMetadataUpdate);

  console.log('RadioGyn initialized successfully');
}

/**
 * Handle audio playing event
 */
function handlePlaying() {
  UIController.setPlayingState(true);
  UIController.updateStatus('online', 'Ao Vivo');
  Visualizer.start();
}

/**
 * Handle audio pause event
 */
function handlePause() {
  UIController.setPlayingState(false);
  UIController.updateStatus('', 'Pausado');
  Visualizer.stop();
}

/**
 * Handle audio waiting/buffering event
 */
function handleWaiting() {
  UIController.updateStatus('connecting', 'Carregando...');
}

/**
 * Handle audio can play event
 */
function handleCanPlay() {
  // Only update status if paused
  if (!AudioPlayer.isPlaying()) {
    UIController.updateStatus('', 'Pronto');
  }
}

/**
 * Handle audio error event
 */
function handleError() {
  UIController.setPlayingState(false);
  UIController.updateStatus('', 'Erro');
  Visualizer.stop();
}

/**
 * Handle audio stalled event
 */
function handleStalled() {
  UIController.updateStatus('connecting', 'Carregando...');
}

/**
 * Handle metadata updates from stream
 * @param {Object} metadata - Metadata object with song, title, songChanged
 */
async function handleMetadataUpdate(metadata) {
  // Update track title (song) - e.g., "HEART - ALONE"
  if (metadata.song) {
    UIController.updateTrackTitle(metadata.song);

    // Fetch album art if song changed
    if (metadata.songChanged) {
      const parsed = parseSongInfo(metadata.song);

      // O stream, quando informa artista/faixa separados, é mais confiável
      // que o parse do texto livre
      const artist = metadata.track?.artist || parsed.artist;
      const track = metadata.track?.title || parsed.track;

      if (artist || track) {
        const imageUrl = await ArtworkService.resolve({
          artist,
          track,
          streamImageUrl: metadata.track?.imageurl
        });
        UIController.updateAlbumCover(imageUrl);
      } else {
        UIController.showPlaceholder();
      }
    }
  }

  // Update radio title - e.g., "Radio GYN"
  if (metadata.title) {
    UIController.updateTrackArtist(metadata.title);
    console.log('Title updated:', metadata.title);
  }
}

// Start the application
init();
