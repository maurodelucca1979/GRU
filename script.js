(function () {
  'use strict';

  const VIDEO_ID = 'IupHSlGsHAg';
  const VIDEO_SI = 'jzaeXVxevAqk4y2G';
  const START_SECONDS = 5;
  const AUTOPLAY_CHECK_DELAY_MS = 1000;

  const iframeEl = document.getElementById('yt-player');
  const overlayBtn = document.getElementById('audio-overlay');
  const replayBtn = document.getElementById('replay-btn');

  let player = null;
  let playerReady = false;
  let autoplayCheckTimer = null;

  function hideOverlay() {
    if (overlayBtn) {
      overlayBtn.hidden = true;
    }
  }

  function showOverlay() {
    if (overlayBtn) {
      overlayBtn.hidden = false;
    }
  }

  function playWithAudioFromStart() {
    hideOverlay();

    if (player && playerReady && typeof player.playVideo === 'function') {
      try {
        player.unMute();
        player.setVolume(100);
        player.seekTo(START_SECONDS, true);
        player.playVideo();
        return;
      } catch (_err) {
        // Fallback below if the YT API call fails
      }
    }

    if (iframeEl) {
      iframeEl.src =
        'https://www.youtube.com/embed/' +
        VIDEO_ID +
        '?si=' +
        VIDEO_SI +
        '&start=' +
        START_SECONDS +
        '&autoplay=1&mute=0&playsinline=1';
    }
  }

  if (overlayBtn) {
    overlayBtn.addEventListener('click', playWithAudioFromStart);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', playWithAudioFromStart);
  }

  const isHttpProtocol =
    window.location.protocol === 'http:' || window.location.protocol === 'https:';

  if (!isHttpProtocol || !iframeEl) {
    return;
  }

  function verifyUnmutedAutoplay() {
    if (!player || !playerReady) {
      return;
    }

    try {
      const state = player.getPlayerState();
      const muted = typeof player.isMuted === 'function' ? player.isMuted() : false;
      const isPlaying =
        window.YT && window.YT.PlayerState && state === window.YT.PlayerState.PLAYING;

      if (!isPlaying || muted) {
        showOverlay();
      } else {
        hideOverlay();
      }
    } catch (_err) {
      showOverlay();
    }
  }

  window.onYouTubeIframeAPIReady = function () {
    if (!window.YT || typeof window.YT.Player !== 'function') {
      return;
    }

    player = new window.YT.Player('yt-player', {
      events: {
        onReady: function (event) {
          playerReady = true;
          try {
            event.target.unMute();
            event.target.setVolume(100);
            event.target.playVideo();
          } catch (_err) {
            showOverlay();
            return;
          }

          clearTimeout(autoplayCheckTimer);
          autoplayCheckTimer = setTimeout(verifyUnmutedAutoplay, AUTOPLAY_CHECK_DELAY_MS);
        },
        onStateChange: function (event) {
          if (
            window.YT &&
            window.YT.PlayerState &&
            event.data === window.YT.PlayerState.PLAYING
          ) {
            const muted =
              typeof event.target.isMuted === 'function' ? event.target.isMuted() : false;
            if (!muted) {
              hideOverlay();
            }
          }
        },
        onError: function () {
          clearTimeout(autoplayCheckTimer);
          hideOverlay();
        }
      }
    });
  };

  const apiScript = document.createElement('script');
  apiScript.src = 'https://www.youtube.com/iframe_api';
  apiScript.async = true;
  document.head.appendChild(apiScript);
})();
