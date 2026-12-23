// Start at the hero on a fresh load or reload instead of restoring an old scroll spot.
window.addEventListener('pageshow', () => {
  window.scrollTo(0, 0);
  requestAnimationFrame(() => window.scrollTo(0, 0));
});

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');

menuToggle?.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
  mainNav.classList.toggle('is-open', !expanded);
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mainNav.classList.remove('is-open');
  });
});

const quizButtons = document.querySelectorAll('[data-answer]');
const quizFeedback = document.querySelector('#quiz-feedback');
quizButtons.forEach((button) => {
  button.addEventListener('click', () => {
    playChime(button.dataset.answer === 'right' ? 'correct' : 'try');
    quizButtons.forEach((item) => item.classList.remove('is-correct', 'is-incorrect'));
    const correct = button.dataset.answer === 'right';
    button.classList.add(correct ? 'is-correct' : 'is-incorrect');
    quizFeedback.textContent = correct
      ? 'You got it! Solar panels turn sunlight into power. ☀️'
      : 'Good try! Hint: it soaks up sunshine. Try again! 🌞';
  });
});

const playFacts = {
  earth: { icon: '🌎', text: 'Earth is our shared home. Plants, animals and people all have a place here!' },
  sun: { icon: '☀️', text: 'The Sun gives us light and warmth. Solar panels can turn its light into electricity!' },
  microbe: { icon: '🦠', text: 'Some tiny microbes help break down old food and return goodness to the soil!' },
};

const playCards = document.querySelectorAll('[data-play]');
const playFact = document.querySelector('#play-fact');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

playCards.forEach((card) => {
  card.addEventListener('click', () => {
    playChime(card.dataset.play);
    playCards.forEach((item) => {
      const selected = item === card;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    const fact = playFacts[card.dataset.play];
    playFact.querySelector('.fact-icon').textContent = fact.icon;
    playFact.querySelector('p').innerHTML = `<strong>Did you know?</strong> ${fact.text}`;
  });

  card.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    card.style.setProperty('--tilt-x', `${(-y * 24).toFixed(1)}deg`);
    card.style.setProperty('--tilt-y', `${(x * 28).toFixed(1)}deg`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--tilt-x');
    card.style.removeProperty('--tilt-y');
  });
});

// Short musical notes play only after an interaction. They can be muted at any time.
const audioStatus = document.querySelector('#audio-status');
const soundToggles = document.querySelectorAll('[data-sound-toggle]');
const songButton = document.querySelector('#song-button');
const lyricLines = document.querySelectorAll('[data-lyric]');
let soundEnabled = true;
let effectContext = null;
let effectUnlocked = false;
let lastEffectAt = 0;
let songPlaying = false;
let songContext = null;
let songTimers = [];

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  soundToggles.forEach((button) => {
    button.setAttribute('aria-pressed', String(enabled));
    button.querySelector('.sound-toggle-label').textContent = enabled ? 'Music sounds on' : 'Music sounds off';
  });
  if (!enabled) stopSong();
}

function playChime(kind = 'tap') {
  if (!soundEnabled || songPlaying) return;
  if (kind === 'hover' && !effectUnlocked) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const now = Date.now();
  if (now - lastEffectAt < (kind === 'hover' ? 250 : 80)) return;
  lastEffectAt = now;
  try {
    effectContext ||= new AudioContextClass();
    const patterns = {
      earth: [392, 523], sun: [523, 659], microbe: [440, 587],
      correct: [523, 659, 784], try: [392, 349], hover: [659],
      welcome: [392, 523, 659], tap: [523, 659], jump: [523, 659, 784, 1046],
    };
    effectContext.resume().then(() => {
      effectUnlocked = true;
      const start = effectContext.currentTime + 0.01;
      (patterns[kind] || patterns.tap).forEach((frequency, index) => {
        const oscillator = effectContext.createOscillator();
        const volume = effectContext.createGain();
        const noteStart = start + index * 0.1;
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, noteStart);
        volume.gain.setValueAtTime(0.0001, noteStart);
        volume.gain.exponentialRampToValueAtTime(0.055, noteStart + 0.018);
        volume.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.22);
        oscillator.connect(volume);
        volume.connect(effectContext.destination);
        oscillator.start(noteStart);
        oscillator.stop(noteStart + 0.23);
      });
    }).catch(() => {});
  } catch { /* The page remains usable without audio support. */ }
}

function stopSong() {
  songTimers.forEach(clearTimeout);
  songTimers = [];
  if (songContext) songContext.close().catch(() => {});
  songContext = null;
  songPlaying = false;
  songButton?.setAttribute('aria-pressed', 'false');
  if (songButton) songButton.querySelector('.song-label').textContent = 'Play the Earth song';
  lyricLines.forEach((line) => line.classList.remove('is-singing'));
}

soundToggles.forEach((button) => button.addEventListener('click', () => {
  setSoundEnabled(!soundEnabled);
  audioStatus.textContent = soundEnabled ? 'Music sounds are on. Tap a world to hear a note!' : 'Music sounds are off.';
  if (soundEnabled) playChime('welcome');
}));

songButton?.addEventListener('click', async () => {
  if (songPlaying) {
    stopSong();
    audioStatus.textContent = 'Earth song stopped.';
    return;
  }
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    audioStatus.textContent = 'Music is not available in this browser. You can still sing the words!';
    return;
  }
  setSoundEnabled(true);
  stopSong();
  try {
    songContext = new AudioContextClass();
    await songContext.resume();
    songPlaying = true;
    songButton.setAttribute('aria-pressed', 'true');
    songButton.querySelector('.song-label').textContent = 'Stop the Earth song';
    const notes = [392,392,440,392,523,494,392,0, 392,440,523,587,523,440,392,0, 523,523,587,523,440,392,440,0, 392,440,523,440,392,349,392,0];
    const beat = 0.32;
    const startAt = songContext.currentTime + 0.08;
    notes.forEach((frequency, index) => {
      if (!frequency) return;
      const start = startAt + index * beat;
      const oscillator = songContext.createOscillator();
      const volume = songContext.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(frequency, start);
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.12, start + 0.025);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + beat * 0.88);
      oscillator.connect(volume);
      volume.connect(songContext.destination);
      oscillator.start(start);
      oscillator.stop(start + beat * 0.9);
    });
    lyricLines.forEach((line, index) => {
      songTimers.push(setTimeout(() => {
        lyricLines.forEach((item) => item.classList.remove('is-singing'));
        line.classList.add('is-singing');
        audioStatus.textContent = `Sing along: ${line.textContent}`;
      }, index * 8 * beat * 1000));
    });
    songTimers.push(setTimeout(() => {
      stopSong();
      audioStatus.textContent = 'Wonderful singing! Play it again whenever you like.';
    }, notes.length * beat * 1000 + 250));
  } catch {
    stopSong();
    audioStatus.textContent = 'The song could not play here. You can still sing the words!';
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopSong();
    effectContext?.suspend().catch(() => {});
  }
});

playCards.forEach((card) => card.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse') playChime('hover');
}));

const riyaCharacter = document.querySelector('.riya-character');
let riyaJumpTimer;
riyaCharacter?.addEventListener('click', () => {
  playChime('jump');
  clearTimeout(riyaJumpTimer);
  riyaCharacter.classList.remove('is-jumping');
  void riyaCharacter.offsetWidth;
  riyaCharacter.classList.add('is-jumping');
  riyaJumpTimer = setTimeout(() => riyaCharacter.classList.remove('is-jumping'), 900);
});

document.querySelectorAll('[data-float-sound]').forEach((object) => {
  object.addEventListener('click', () => {
    playChime(object.dataset.floatSound);
    object.classList.remove('is-popped');
    void object.offsetWidth;
    object.classList.add('is-popped');
    setTimeout(() => object.classList.remove('is-popped'), 520);
  });
});

document.querySelectorAll('.world-card').forEach((card) => {
  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') playChime('hover');
  });
});

document.querySelectorAll('.world-card a, .hero-actions a, .hero-orb').forEach((item) => {
  item.addEventListener('click', () => playChime('tap'));
});

// Small perspective shifts make the illustrated scenes feel touchable.
document.querySelectorAll('.world-card, .hero-visual').forEach((item) => {
  item.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    const bounds = item.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    item.style.setProperty('--hover-x', `${(-y * 7).toFixed(1)}deg`);
    item.style.setProperty('--hover-y', `${(x * 8).toFixed(1)}deg`);
  });
  item.addEventListener('pointerleave', () => {
    item.style.removeProperty('--hover-x');
    item.style.removeProperty('--hover-y');
  });
});

// Start the hero with sound when the browser allows it. If it blocks audible
// autoplay, keep the video moving silently and unlock sound on a visitor tap.
// Clidemy's own forest clip remains visible if an embed cannot play.
const hero = document.querySelector('.hero');
const heroFallback = document.querySelector('#hero-fallback');
const motionToggle = document.querySelector('#motion-toggle');
const heroSoundToggle = document.querySelector('#hero-sound-toggle');
const welcomeAudio = document.querySelector('#welcome-audio');
const welcomePlay = document.querySelector('#welcome-play');
const welcomeStatus = document.querySelector('#welcome-status');
const welcomePoster = document.querySelector('#welcome-poster');
const welcomeAnimation = document.querySelector('#welcome-animation');
const welcomeFrames = new Image();
let welcomeFramesReady = false;
welcomePlay.disabled = true;
welcomeStatus.textContent = 'Getting Riya ready…';
welcomeFrames.onload = () => {
  welcomeFramesReady = true;
  welcomePlay.disabled = false;
  welcomeStatus.textContent = 'Her video and sound start together when you tap.';
};
welcomeFrames.onerror = () => {
  welcomeStatus.textContent = 'Riya’s animation could not load. Please refresh the page.';
};
welcomeFrames.src = 'assets/riya-wave-frames.png';
let youtubePlayer = null;
let youtubeRequested = false;
let heroMotionPaused = false;
let heroSoundEnabled = true;
let heroSoundNeedsGesture = false;
let welcomeActive = false;
let welcomeFrame = null;

function applyHeroSound() {
  const canHearHero = heroSoundEnabled && !heroSoundNeedsGesture && !welcomeActive && !heroMotionPaused;
  const youtubeVisible = hero.classList.contains('youtube-active') && window.innerWidth >= 700;
  heroFallback.muted = !canHearHero || youtubeVisible;
  heroFallback.volume = 0.55;
  try {
    if (youtubePlayer?.mute && youtubePlayer?.unMute) {
      if (canHearHero && youtubeVisible) {
        youtubePlayer.setVolume(55);
        youtubePlayer.unMute();
      } else youtubePlayer.mute();
    }
  } catch { /* The local background remains available if YouTube is blocked. */ }
  heroSoundToggle.setAttribute('aria-pressed', String(heroSoundEnabled && !heroSoundNeedsGesture));
  heroSoundToggle.textContent = !heroSoundEnabled ? '🔊 Turn on video sound' : heroSoundNeedsGesture ? '🔊 Tap for video sound' : '🔇 Turn video sound off';
}

function updateMotionToggle() {
  motionToggle.setAttribute('aria-pressed', String(heroMotionPaused));
  motionToggle.textContent = heroMotionPaused ? 'Play background video' : 'Pause background video';
}

function startFallback() {
  if (!heroMotionPaused && !welcomeActive && !hero.classList.contains('youtube-active')) {
    applyHeroSound();
    heroFallback.play().catch(() => {
      if (heroMotionPaused || welcomeActive || hero.classList.contains('youtube-active')) return;
      if (heroSoundEnabled) heroSoundNeedsGesture = true;
      applyHeroSound();
      heroFallback.play().catch(() => {});
    });
  }
}

function loadYoutubeBackground() {
  if (youtubeRequested) return;
  youtubeRequested = true;
  window.onYouTubeIframeAPIReady = () => {
    youtubePlayer = new window.YT.Player('hero-youtube-player', {
      host: 'https://www.youtube-nocookie.com',
      videoId: 'ZY0RptTTSTs',
      playerVars: {
        autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: 'ZY0RptTTSTs',
        playsinline: 1, rel: 0, modestbranding: 1, vq: 'hd1080',
        cc_load_policy: 0, iv_load_policy: 3,
        origin: window.location.origin,
      },
      events: {
        onReady(event) {
          event.target.mute();
          if (!heroMotionPaused && !welcomeActive) {
            event.target.playVideo();
            event.target.setPlaybackQuality?.('hd1080');
          }
        },
        onStateChange(event) {
          if (event.data === window.YT.PlayerState.PLAYING && !heroMotionPaused && !welcomeActive && window.innerWidth >= 700) {
            hero.classList.add('youtube-active');
            heroFallback.pause();
            applyHeroSound();
          } else if (event.data === window.YT.PlayerState.PAUSED && hero.classList.contains('youtube-active') && !heroMotionPaused && !welcomeActive) {
            hero.classList.remove('youtube-active');
            startFallback();
          }
        },
        onError() {
          hero.classList.remove('youtube-active');
          startFallback();
        },
      },
    });
  };
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  script.async = true;
  script.onerror = startFallback;
  document.head.append(script);
}

updateMotionToggle();
applyHeroSound();
if (heroMotionPaused) heroFallback.pause();
else {
  startFallback();
  if (window.innerWidth >= 700) loadYoutubeBackground();
}

motionToggle.addEventListener('click', () => {
  heroMotionPaused = !heroMotionPaused;
  updateMotionToggle();
  if (heroMotionPaused) {
    heroFallback.pause();
    youtubePlayer?.pauseVideo();
  } else if (!welcomeActive) {
    startFallback();
    if (window.innerWidth >= 700 && !youtubeRequested) loadYoutubeBackground();
    if (window.innerWidth >= 700) youtubePlayer?.playVideo();
  }
  applyHeroSound();
});

heroSoundToggle.addEventListener('click', () => {
  if (heroSoundNeedsGesture) {
    heroSoundNeedsGesture = false;
    heroSoundEnabled = true;
  } else heroSoundEnabled = !heroSoundEnabled;
  if (heroSoundEnabled && heroMotionPaused) {
    heroMotionPaused = false;
    updateMotionToggle();
    if (!welcomeActive) {
      startFallback();
      if (window.innerWidth >= 700) youtubePlayer?.playVideo();
    }
  }
  applyHeroSound();
  if (heroSoundEnabled && !heroMotionPaused && !welcomeActive) {
    if (hero.classList.contains('youtube-active')) youtubePlayer?.playVideo();
    else startFallback();
  }
});

function unlockHeroSound(event) {
  if (!heroSoundNeedsGesture || !heroSoundEnabled || (event.target instanceof Element && event.target.closest('#hero-sound-toggle, #motion-toggle, #welcome-play, #song-button'))) return;
  heroSoundNeedsGesture = false;
  applyHeroSound();
  if (!heroMotionPaused && !welcomeActive) {
    if (hero.classList.contains('youtube-active')) youtubePlayer?.playVideo();
    else startFallback();
  }
}
document.addEventListener('pointerdown', unlockHeroSound, {capture: true});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') unlockHeroSound(event);
}, {capture: true});

// The welcome uses transparent frames from the supplied MP4. Its extracted audio
// is the playback clock, so the visible wave and sound always pause together.
function drawWelcomeFrame() {
  if (welcomeAudio.paused || welcomeAudio.ended || !welcomeFramesReady) return;
  const frameIndex = Math.min(39, Math.max(0, Math.floor(welcomeAudio.currentTime * 10)));
  if (welcomeAnimation.dataset.frame !== String(frameIndex)) {
    welcomeAnimation.style.backgroundPosition = `${(frameIndex % 5) * 25}% ${Math.floor(frameIndex / 5) * 100 / 7}%`;
    welcomeAnimation.dataset.frame = String(frameIndex);
  }
  welcomeFrame = requestAnimationFrame(drawWelcomeFrame);
}

function stopWelcomeFrames() {
  if (welcomeFrame === null) return;
  cancelAnimationFrame(welcomeFrame);
  welcomeFrame = null;
}

function resumeBackgroundAfterWelcome() {
  if (heroMotionPaused) return;
  if (window.innerWidth >= 700 && hero.classList.contains('youtube-active') && youtubePlayer?.playVideo) youtubePlayer.playVideo();
  else startFallback();
}

welcomePlay?.addEventListener('click', async () => {
  if (!welcomeFramesReady) return;
  if (!welcomeAudio.paused && !welcomeAudio.ended) {
    welcomeAudio.pause();
    return;
  }
  try {
    if (welcomeAudio.ended) welcomeAudio.currentTime = 0;
    welcomeAudio.volume = 1;
    await welcomeAudio.play();
  } catch {
    welcomeAudio.pause();
    welcomeActive = false;
    resumeBackgroundAfterWelcome();
    applyHeroSound();
    welcomeStatus.textContent = 'The welcome could not play. Tap Hi Riya to try again.';
  }
});

welcomeAudio?.addEventListener('play', () => {
  welcomeActive = true;
  heroFallback.pause();
  youtubePlayer?.pauseVideo();
  applyHeroSound();
  welcomeStatus.textContent = 'Starting Riya’s welcome…';
});

welcomeAudio?.addEventListener('playing', () => {
  welcomeActive = true;
  heroFallback.pause();
  youtubePlayer?.pauseVideo();
  applyHeroSound();
  welcomeAnimation.style.backgroundPosition = '0% 0%';
  delete welcomeAnimation.dataset.frame;
  welcomePoster.hidden = true;
  welcomeAnimation.hidden = false;
  stopWelcomeFrames();
  welcomeFrame = requestAnimationFrame(drawWelcomeFrame);
  welcomePlay.textContent = '⏸ Pause Riya';
  welcomePlay.setAttribute('aria-pressed', 'true');
  welcomeStatus.textContent = 'Riya’s video and sound are playing together.';
});

welcomeAudio?.addEventListener('waiting', () => {
  welcomeStatus.textContent = 'Riya’s video is loading…';
});

welcomeAudio?.addEventListener('error', () => {
  welcomeActive = false;
  stopWelcomeFrames();
  welcomePoster.hidden = false;
  welcomeAnimation.hidden = true;
  resumeBackgroundAfterWelcome();
  applyHeroSound();
  welcomePlay.textContent = '👋 Hi Riya!';
  welcomePlay.setAttribute('aria-pressed', 'false');
  welcomeStatus.textContent = 'The welcome video could not load. Please refresh the page.';
});

welcomeAudio?.addEventListener('pause', () => {
  welcomeActive = false;
  stopWelcomeFrames();
  resumeBackgroundAfterWelcome();
  applyHeroSound();
  welcomePlay.textContent = welcomeAudio.ended ? '👋 Hi Riya again!' : '▶ Continue Riya';
  welcomePlay.setAttribute('aria-pressed', 'false');
  welcomeStatus.textContent = welcomeAudio.ended ? 'Riya finished her welcome.' : 'Riya’s video and sound are paused.';
});

welcomeAudio?.addEventListener('ended', () => {
  welcomeActive = false;
  stopWelcomeFrames();
  resumeBackgroundAfterWelcome();
  applyHeroSound();
  welcomePlay.textContent = '👋 Hi Riya again!';
  welcomePlay.setAttribute('aria-pressed', 'false');
  welcomeStatus.textContent = 'Riya finished her welcome.';
});

window.addEventListener('resize', () => {
  if (!heroMotionPaused && !welcomeActive && window.innerWidth >= 700 && !youtubeRequested) loadYoutubeBackground();
  if (window.innerWidth < 700 && hero.classList.contains('youtube-active')) {
    hero.classList.remove('youtube-active');
    youtubePlayer?.pauseVideo();
    startFallback();
  }
  if (window.innerWidth >= 700 && !heroMotionPaused && !welcomeActive && youtubePlayer?.playVideo && !hero.classList.contains('youtube-active')) youtubePlayer.playVideo();
  applyHeroSound();
});
