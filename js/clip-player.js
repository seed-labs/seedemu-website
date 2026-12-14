// Each scene renders a frame at an absolute time, including after a seek or replay.
window.seedClipPlayer = function (player, render, options = {}) {
  const { autoplay = false, localizeScene } = options;
  const preview = player.querySelector('[data-clip-poster]');
  const controls = player.querySelector('[data-clip-controls]');
  const toggle = player.querySelector('[data-clip-toggle]');
  const restart = player.querySelector('[data-clip-restart]');
  const seek = player.querySelector('[data-clip-seek]');
  const time = player.querySelector('[data-clip-time]');
  const fullscreen = player.querySelector('[data-clip-fullscreen]');
  const expand = fullscreen.querySelector('[data-clip-expand]');
  const contract = fullscreen.querySelector('[data-clip-contract]');
  const duration = Number(seek.max);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let elapsed = autoplay && reduceMotion ? duration : 0;
  let playing = false;
  let animationFrame = 0;
  let startTime = 0;
  let previousFrame = -1;
  let observer;
  let scrubPointer = null;
  let resumeAfterScrub = false;

  function timeLabel(seconds) {
    const rounded = Math.floor(seconds);
    return Math.floor(rounded / 60) + ':' + String(rounded % 60).padStart(2, '0');
  }

  function updateProgress() {
    if (scrubPointer === null) seek.value = elapsed;
    const label = timeLabel(elapsed) + ' / ' + timeLabel(duration);
    if (time.textContent !== label) {
      time.textContent = label;
      seek.setAttribute('aria-valuetext', label);
    }
  }

  function draw() {
    if (preview) preview.hidden = elapsed > 0 || playing;
    render(elapsed);
    updateProgress();
  }

  function updateToggle() {
    const mode = playing ? 'pause' : elapsed >= duration ? 'repeat' : 'play';
    const en = { pause: 'Pause animation', repeat: 'Replay animation', play: 'Play animation' };
    const zh = { pause: '暂停动画', repeat: '重播动画', play: '播放动画' };
    const labels = document.documentElement.dataset.siteLanguage === 'zh' ? zh : en;
    toggle.title = labels[mode];
    toggle.setAttribute('aria-label', labels[mode]);
    toggle.dataset.playing = String(playing);
  }

  function setControlLabel(button, label) {
    button.title = label;
    button.setAttribute('aria-label', label);
  }

  function updateFullscreen() {
    const active = document.fullscreenElement === player;
    const zh = document.documentElement.dataset.siteLanguage === 'zh';
    expand.hidden = active;
    contract.hidden = !active;
    setControlLabel(fullscreen, active ? (zh ? '退出全屏' : 'Exit full screen') : (zh ? '全屏' : 'Full screen'));
  }

  function localize() {
    const zh = document.documentElement.dataset.siteLanguage === 'zh';
    localizeScene?.(zh);
    controls.setAttribute('aria-label', zh ? '动画播放控制' : 'Animation playback');
    seek.setAttribute('aria-label', zh ? '动画进度' : 'Animation progress');
    setControlLabel(restart, zh ? '从头播放' : 'Restart animation');
    updateFullscreen();
    updateToggle();
  }

  function tick(now) {
    elapsed = Math.max(0, Math.min(duration, (now - startTime) / 1000));
    const frame = Math.floor(elapsed * 30);
    if (frame !== previousFrame || elapsed === duration) {
      draw();
      previousFrame = frame;
    }
    if (elapsed < duration) animationFrame = requestAnimationFrame(tick);
    else {
      playing = false;
      updateToggle();
    }
  }

  function play() {
    cancelAnimationFrame(animationFrame);
    if (elapsed >= duration) elapsed = 0;
    startTime = performance.now() - elapsed * 1000;
    previousFrame = Math.floor(elapsed * 30);
    playing = true;
    draw();
    updateToggle();
    animationFrame = requestAnimationFrame(tick);
  }

  function pause() {
    cancelAnimationFrame(animationFrame);
    playing = false;
    updateToggle();
  }

  toggle.addEventListener('click', () => {
    observer?.disconnect();
    if (playing) pause();
    else play();
  });
  restart.addEventListener('click', () => {
    observer?.disconnect();
    elapsed = 0;
    play();
  });

  seek.addEventListener('pointerdown', event => {
    observer?.disconnect();
    scrubPointer = event.pointerId;
    resumeAfterScrub = playing;
    pause();
  });

  seek.addEventListener('input', () => {
    observer?.disconnect();
    elapsed = Number(seek.value);
    if (playing) {
      if (elapsed >= duration) pause();
      else startTime = performance.now() - elapsed * 1000;
    }
    previousFrame = -1;
    draw();
    updateToggle();
  });

  function endScrub(event) {
    if (event.pointerId !== scrubPointer) return;
    scrubPointer = null;
    if (resumeAfterScrub && elapsed < duration) play();
    resumeAfterScrub = false;
  }
  window.addEventListener('pointerup', endScrub);
  window.addEventListener('pointercancel', endScrub);

  player.querySelector('[data-clip-stage]')?.addEventListener('click', () => toggle.click());

  if (document.fullscreenEnabled && player.requestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement === player) await document.exitFullscreen();
        else await player.requestFullscreen();
      } catch (error) {}
    });
    document.addEventListener('fullscreenchange', updateFullscreen);
  }
  document.addEventListener('site-language-change', () => {
    localize();
    draw();
  });
  localize();
  draw();

  if (autoplay && !reduceMotion) {
    observer = new IntersectionObserver(entries => {
      if (entries[0].intersectionRatio < 0.35) return;
      observer.disconnect();
      if (!playing) play();
    }, { threshold: 0.35 });
    observer.observe(player);
  }
};
