/* =========================================================
   GLOBAL STATE
========================================================= */
const state = {
  userName: 'friend',
  musicOn: true,
  audioCtx: null,
  musicNodes: null,
  fireworksRunning: false
};

/* =========================================================
   SCREEN NAVIGATION
========================================================= */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

/* =========================================================
   NIGHT SKY CANVAS: moon, stars, clouds, shooting stars, fireworks
========================================================= */
const canvas = document.getElementById('sky-canvas');
const ctx = canvas.getContext('2d');
let W, H;

function resizeCanvas() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- Stars ---
const stars = [];
const STAR_COUNT = 140;
for (let i = 0; i < STAR_COUNT; i++) {
  stars.push({
    x: Math.random() * W,
    y: Math.random() * H * 0.75,
    r: Math.random() * 1.4 + 0.3,
    baseAlpha: Math.random() * 0.6 + 0.3,
    twinkleSpeed: Math.random() * 0.02 + 0.005,
    phase: Math.random() * Math.PI * 2
  });
}

// --- Clouds ---
const clouds = [];
const CLOUD_COUNT = 5;
for (let i = 0; i < CLOUD_COUNT; i++) {
  clouds.push(makeCloud());
}
function makeCloud() {
  return {
    x: Math.random() * W,
    y: Math.random() * H * 0.4 + 20,
    scale: Math.random() * 0.8 + 0.6,
    speed: Math.random() * 0.15 + 0.05,
    alpha: Math.random() * 0.12 + 0.06
  };
}
function drawCloud(c) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(c.scale, c.scale);
  ctx.fillStyle = `rgba(255,255,255,${c.alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.arc(35, -10, 26, 0, Math.PI * 2);
  ctx.arc(65, 0, 32, 0, Math.PI * 2);
  ctx.arc(30, 12, 34, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// --- Moon ---
function drawMoon() {
  const mx = W * 0.78;
  const my = H * 0.16;
  const r = Math.min(W, H) * 0.08;

  const glow = ctx.createRadialGradient(mx, my, r * 0.5, mx, my, r * 3.2);
  glow.addColorStop(0, 'rgba(255, 250, 220, 0.35)');
  glow.addColorStop(1, 'rgba(255, 250, 220, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(mx, my, r * 3.2, 0, Math.PI * 2);
  ctx.fill();

  const body = ctx.createRadialGradient(mx - r * 0.3, my - r * 0.3, r * 0.1, mx, my, r);
  body.addColorStop(0, '#fffef2');
  body.addColorStop(1, '#f4e8c9');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(mx, my, r, 0, Math.PI * 2);
  ctx.fill();

  // craters
  ctx.fillStyle = 'rgba(210, 195, 160, 0.35)';
  [[-0.3, -0.2, 0.16], [0.25, 0.1, 0.12], [-0.1, 0.35, 0.09], [0.35, -0.35, 0.07]].forEach(([dx, dy, dr]) => {
    ctx.beginPath();
    ctx.arc(mx + dx * r, my + dy * r, dr * r, 0, Math.PI * 2);
    ctx.fill();
  });
}

// --- Shooting stars ---
const shootingStars = [];
function spawnShootingStar() {
  shootingStars.push({
    x: Math.random() * W * 0.6,
    y: Math.random() * H * 0.3,
    len: Math.random() * 80 + 60,
    speed: Math.random() * 8 + 10,
    angle: Math.PI / 5,
    life: 1
  });
}
setInterval(() => {
  if (Math.random() < 0.6) spawnShootingStar();
}, 3200);

function drawShootingStars() {
  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    const dx = Math.cos(s.angle) * s.len;
    const dy = Math.sin(s.angle) * s.len;
    const grad = ctx.createLinearGradient(s.x, s.y, s.x - dx, s.y - dy);
    grad.addColorStop(0, `rgba(255,255,255,${s.life})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - dx, s.y - dy);
    ctx.stroke();

    s.x += Math.cos(s.angle) * s.speed;
    s.y += Math.sin(s.angle) * s.speed;
    s.life -= 0.012;
    if (s.life <= 0 || s.x < -100 || s.y > H + 100) shootingStars.splice(i, 1);
  }
}

// --- Fireworks ---
const fireworkParticles = [];
function launchFirework(x, y) {
  const colors = ['#ff9ec4', '#f4c95d', '#c9a0ff', '#ffffff', '#ff6b8a'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  const count = 46;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = Math.random() * 4 + 2;
    fireworkParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      color
    });
  }
}
function fireworksLoop() {
  if (!state.fireworksRunning) return;
  if (Math.random() < 0.045) {
    launchFirework(Math.random() * W * 0.8 + W * 0.1, Math.random() * H * 0.45 + 40);
  }
  setTimeout(fireworksLoop, 60);
}
function drawFireworks() {
  for (let i = fireworkParticles.length - 1; i >= 0; i--) {
    const p = fireworkParticles[i];
    ctx.globalAlpha = Math.max(p.life, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.045;
    p.life -= 0.014;
    if (p.life <= 0) fireworkParticles.splice(i, 1);
  }
}

// --- Main render loop ---
let t = 0;
function renderLoop() {
  ctx.clearRect(0, 0, W, H);

  clouds.forEach(c => {
    c.x += c.speed;
    if (c.x > W + 150) c.x = -150;
    drawCloud(c);
  });

  drawMoon();

  stars.forEach(s => {
    s.phase += s.twinkleSpeed;
    const alpha = s.baseAlpha + Math.sin(s.phase) * 0.25;
    ctx.fillStyle = `rgba(255,255,255,${Math.max(alpha, 0.1)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  });

  drawShootingStars();
  drawFireworks();

  t++;
  requestAnimationFrame(renderLoop);
}
renderLoop();

/* =========================================================
   ROSE PETALS
========================================================= */
const petalsContainer = document.getElementById('petals-container');
function spawnPetal() {
  const petal = document.createElement('div');
  petal.className = 'petal';
  const size = Math.random() * 14 + 10;
  const startX = Math.random() * window.innerWidth;
  const duration = Math.random() * 6 + 7;
  const drift = (Math.random() - 0.5) * 200;
  const rotateStart = Math.random() * 360;
  const hue = Math.random() > 0.5 ? '#ff6b9d' : '#ff9ec4';

  petal.style.left = startX + 'px';
  petal.style.width = size + 'px';
  petal.style.height = size * 0.8 + 'px';
  petal.style.background = `radial-gradient(circle at 30% 30%, ${hue}, #c21e46)`;
  petal.style.borderRadius = '0 60% 0 60%';
  petal.style.transform = `rotate(${rotateStart}deg)`;

  petalsContainer.appendChild(petal);

  const animation = petal.animate([
    { transform: `translate(0, -20px) rotate(${rotateStart}deg)`, opacity: 0.9 },
    { transform: `translate(${drift}px, ${window.innerHeight + 40}px) rotate(${rotateStart + 360}deg)`, opacity: 0.2 }
  ], {
    duration: duration * 1000,
    easing: 'linear'
  });

  animation.onfinish = () => petal.remove();
}
setInterval(spawnPetal, 900);

/* =========================================================
   AMBIENT MUSIC (Web Audio API generative pad, no external files)
========================================================= */
function initAudio() {
  if (state.audioCtx) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  state.audioCtx = new AudioContext();

  const ctxA = state.audioCtx;
  const masterGain = ctxA.createGain();
  masterGain.gain.value = 0.06;
  masterGain.connect(ctxA.destination);

  const notes = [261.63, 329.63, 392.00, 466.16]; // C E G Bb - soft major7 pad
  const oscillators = [];

  notes.forEach((freq, i) => {
    const osc = ctxA.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const gain = ctxA.createGain();
    gain.gain.value = 0;

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start();

    oscillators.push({ osc, gain });

    // gentle fade-in, staggered
    gain.gain.setTargetAtTime(0.9 / notes.length, ctxA.currentTime + i * 0.6, 2);
  });

  // slow filter sweep for movement
  const filter = ctxA.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  masterGain.disconnect();
  masterGain.connect(filter);
  filter.connect(ctxA.destination);

  let sweep = 0;
  const sweepInterval = setInterval(() => {
    sweep += 0.02;
    filter.frequency.value = 900 + Math.sin(sweep) * 400;
  }, 100);

  state.musicNodes = { masterGain, oscillators, filter, sweepInterval };
}

function setMusicVolume(on) {
  if (!state.musicNodes) return;
  const target = on ? 0.06 : 0;
  state.musicNodes.masterGain.gain.setTargetAtTime(target, state.audioCtx.currentTime, 0.6);
}

function toggleMusic() {
  state.musicOn = !state.musicOn;
  setMusicVolume(state.musicOn);
  const btn = document.getElementById('btn-mute');
  btn.classList.toggle('muted', !state.musicOn);
}

/* =========================================================
   SCREEN 1 -> 2 : WELCOME -> NAME
========================================================= */
document.getElementById('btn-start').addEventListener('click', () => {
  initAudio(); // unlock audio on first real gesture
  showScreen('screen-name');
  setTimeout(() => document.getElementById('name-input').focus(), 300);
});

/* =========================================================
   SCREEN 2 -> 3 : NAME -> HAPPY BIRTHDAY
========================================================= */
function submitName() {
  const input = document.getElementById('name-input');
  const val = input.value.trim();
  state.userName = val.length ? val : 'friend';

  document.getElementById('birthday-name').textContent = state.userName;
  document.getElementById('finale-name').textContent = state.userName;
  document.getElementById('letter-salutation').textContent = `Dear ${state.userName},`;

  showScreen('screen-birthday');
}
document.getElementById('btn-name-submit').addEventListener('click', submitName);
document.getElementById('name-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') submitName();
});

/* =========================================================
   SCREEN 3 -> 4 : HAPPY BIRTHDAY -> GIFT QUESTION
========================================================= */
document.getElementById('btn-to-gift').addEventListener('click', () => {
  showScreen('screen-gift');
});

/* =========================================================
   SCREEN 4 : GIFT QUESTION - RUNAWAY NO BUTTON
========================================================= */
const btnNo = document.getElementById('btn-no');
const btnYes = document.getElementById('btn-yes');
const giftScreen = document.getElementById('screen-gift');
const playfulText = document.getElementById('playful-text');

const playfulMessages = [
  "It's a really good one, promise.",
  "Come on, don't be shy...",
  "You sure about that?",
  "It's already wrapped!",
  "Okay fine, I'll just wait here.",
  "Last chance to say yes normally!"
];
let dodgeCount = 0;

function moveNoButton() {
  const rect = btnNo.getBoundingClientRect();
  const margin = 20;
  const maxX = window.innerWidth - rect.width - margin;
  const maxY = window.innerHeight - rect.height - margin;

  const newX = Math.random() * (maxX - margin) + margin;
  const newY = Math.random() * (maxY - margin) + margin;

  btnNo.classList.add('runaway');
  btnNo.style.left = newX + 'px';
  btnNo.style.top = newY + 'px';

  dodgeCount++;
  const msgIndex = Math.min(dodgeCount, playfulMessages.length - 1);
  playfulText.style.opacity = 0;
  setTimeout(() => {
    playfulText.textContent = playfulMessages[msgIndex];
    playfulText.style.opacity = 1;
  }, 200);
}

// Desktop: dodge on hover. Mobile: dodge on touchstart (before click registers).
btnNo.addEventListener('mouseenter', moveNoButton);
btnNo.addEventListener('touchstart', (e) => {
  e.preventDefault();
  moveNoButton();
}, { passive: false });
btnNo.addEventListener('click', (e) => {
  e.preventDefault();
  moveNoButton();
});

btnYes.addEventListener('click', () => {
  showScreen('screen-envelope');
});

/* =========================================================
   SCREEN 5 : ENVELOPE
========================================================= */
const envelope = document.getElementById('envelope');
let envelopeOpened = false;

envelope.addEventListener('click', () => {
  if (envelopeOpened) return;
  envelopeOpened = true;
  envelope.classList.add('opened');

  setTimeout(() => {
    showScreen('screen-letter');
    startTypewriter();
  }, 1400);
});

/* =========================================================
   SCREEN 6 : LETTER - TYPEWRITER EFFECT
========================================================= */
function buildLetterText(name) {
  return `Every year gives us a day to pause and be grateful for someone whose presence quietly makes everything better - today, that day is yours.\n\nI hope you feel how loved you are, ${name}. Not just today, but on every ordinary day in between the celebrations. You bring warmth into rooms without even trying, and the world genuinely feels a little softer because you're in it.\n\nSo tonight, let the stars do their thing, let the sky light up, and let yourself be celebrated. You've earned every bit of it.`;
}

let typewriterTimer = null;

function startTypewriter() {
  const bodyEl = document.getElementById('letter-body');
  const cursorEl = document.getElementById('typewriter-cursor');
  const signoffEl = document.getElementById('letter-signoff');
  const finaleBtn = document.getElementById('btn-finale');

  bodyEl.textContent = '';
  signoffEl.textContent = '';
  signoffEl.classList.remove('show');
  finaleBtn.classList.add('hidden');
  cursorEl.classList.remove('hidden');

  const fullText = buildLetterText(state.userName);
  let i = 0;

  clearInterval(typewriterTimer);
  typewriterTimer = setInterval(() => {
    if (i < fullText.length) {
      bodyEl.textContent += fullText.charAt(i);
      i++;
    } else {
      clearInterval(typewriterTimer);
      cursorEl.classList.add('hidden');
      signoffEl.textContent = `With all my love, always.`;
      requestAnimationFrame(() => signoffEl.classList.add('show'));
      finaleBtn.classList.remove('hidden');
    }
  }, 28);
}

document.getElementById('btn-mute').addEventListener('click', toggleMusic);

/* =========================================================
   SCREEN 6 -> 7 : LETTER -> FINALE (fireworks)
========================================================= */
document.getElementById('btn-finale').addEventListener('click', () => {
  showScreen('screen-finale');
  state.fireworksRunning = true;
  fireworksLoop();
});

/* =========================================================
   SCREEN 7 : REPLAY
========================================================= */
document.getElementById('btn-replay').addEventListener('click', () => {
  state.fireworksRunning = false;
  fireworkParticles.length = 0;
  document.getElementById('name-input').value = '';
  btnNo.classList.remove('runaway');
  btnNo.style.left = '';
  btnNo.style.top = '';
  dodgeCount = 0;
  playfulText.textContent = playfulMessages[0];
  envelopeOpened = false;
  envelope.classList.remove('opened');
  showScreen('screen-welcome');
});

