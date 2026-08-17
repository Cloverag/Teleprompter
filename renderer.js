const viewport = document.getElementById('script-viewport');
const content = document.getElementById('script-content');
const playPauseBtn = document.getElementById('play-pause');
const speedInput = document.getElementById('speed');
const fontSizeInput = document.getElementById('font-size');
const opacityInput = document.getElementById('opacity');
const resetScrollBtn = document.getElementById('reset-scroll');
const statusText = document.getElementById('status-text');

let scrolling = false;
let speed = parseInt(speedInput.value, 10); // px per tick (roughly)
let rafId = null;

function tick() {
  if (scrolling && speed > 0) {
    viewport.scrollTop += speed * 0.15;
  }
  rafId = requestAnimationFrame(tick);
}
rafId = requestAnimationFrame(tick);

function setPlaying(val) {
  scrolling = val;
  playPauseBtn.textContent = scrolling ? '⏸' : '▶';
}

playPauseBtn.addEventListener('click', () => setPlaying(!scrolling));

speedInput.addEventListener('input', () => {
  speed = parseInt(speedInput.value, 10);
});

fontSizeInput.addEventListener('input', () => {
  content.style.fontSize = `${fontSizeInput.value}px`;
});

opacityInput.addEventListener('input', () => {
  document.body.style.opacity = parseInt(opacityInput.value, 10) / 100;
});

resetScrollBtn.addEventListener('click', () => {
  viewport.scrollTop = 0;
});

// Pause auto-scroll while actively editing the script text
content.addEventListener('focus', () => setPlaying(false));

// --- IPC-driven controls from global shortcuts (main.js) ---
if (window.overlay) {
  window.overlay.onToggleScroll(() => setPlaying(!scrolling));

  window.overlay.onScrollSpeedChange((delta) => {
    speed = Math.max(0, Math.min(10, speed + delta));
    speedInput.value = speed;
  });

  window.overlay.onClickThroughChanged((isClickThrough) => {
    statusText.textContent = isClickThrough
      ? 'click-through ON · Ctrl+Shift+X to interact again'
      : 'protected · Ctrl+Shift+H hide · Ctrl+Shift+X click-through';
  });

  window.overlay.onProtectionChanged((isProtected) => {
    statusText.textContent = isProtected
      ? 'protected from screen capture'
      : 'WARNING: visible to screen capture';
  });
}
