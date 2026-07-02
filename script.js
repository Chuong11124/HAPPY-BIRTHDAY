/* ============================================================
   BIRTHDAY SPA – script.js
   Vanilla JS, no dependencies (except canvas-confetti via CDN)
============================================================ */

'use strict';

/* ── CANVAS CONFETTI ──────────────────────────────────────── */
const confettiScript = document.createElement('script');
confettiScript.src = 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js';
document.head.appendChild(confettiScript);

/* ── STATE ────────────────────────────────────────────────── */
let musicPlaying = false;
let currentPage  = 1;

/* ── UTILITIES ────────────────────────────────────────────── */
const $  = id => document.getElementById(id);
const qs = s  => document.querySelector(s);

function showScreen(id) {
  document.querySelectorAll('#page1 .screen').forEach(s => s.classList.remove('active'));
  $(id).classList.add('active');
}

function goToPage(n) {
  const overlay  = $('transitionOverlay');
  const fromPage = $(`page${currentPage}`);
  const toPage   = $(`page${n}`);

  if (!overlay) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    toPage.classList.add('active');
    currentPage = n;
    if (n === 2) initPage2();
    if (n === 3) initPage3();
    if (n === 4) initPage4();
    return;
  }

  overlay.classList.add('flash-in');
  fromPage.classList.add('page-exit');
  spawnTransitionParticles();

  setTimeout(() => {
    document.querySelectorAll('.page').forEach(p => {
      p.classList.remove('active', 'page-exit', 'page-enter');
    });
    toPage.classList.add('active', 'page-enter');
    currentPage = n;

    if (n === 2) initPage2();
    if (n === 3) initPage3();
    if (n === 4) initPage4();

    overlay.classList.remove('flash-in');
    overlay.classList.add('flash-out');
    setTimeout(() => {
      overlay.classList.remove('flash-out');
      toPage.classList.remove('page-enter');
    }, 500);

  }, 320);
}

/* ── Hạt tim/sao bắn ra khi chuyển trang ─────────────────── */
function spawnTransitionParticles() {
  const emojis = ['💗','✨','🌸','⭐','💫'];
  const count  = 12;
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angle = Math.random() * 360;
      const dist  = 80 + Math.random() * 120;
      const dur   = 0.6 + Math.random() * 0.4;
      el.style.cssText = `
        position: fixed;
        left: 50%; top: 50%;
        font-size: ${12 + Math.random() * 14}px;
        pointer-events: none;
        z-index: 950;
        transform: translate(-50%,-50%);
        animation: tpFly ${dur}s ease-out forwards;
        --tx: ${Math.cos(angle * Math.PI/180) * dist}px;
        --ty: ${Math.sin(angle * Math.PI/180) * dist}px;
      `;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }, i * 18);
  }

  if (!document.getElementById('tp-style')) {
    const s = document.createElement('style');
    s.id = 'tp-style';
    s.textContent = `
      @keyframes tpFly {
        0%   { opacity: 1; transform: translate(-50%,-50%) scale(1); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0.3); }
      }
    `;
    document.head.appendChild(s);
  }
}

/* ============================================================
   LOADING SCREEN
============================================================ */
(function initLoading() {
  const bar   = $('progressBar');
  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 4 + 2;
    if (progress >= 100) {
      progress = 100;
      bar.style.width = '100%';
      clearInterval(interval);
      setTimeout(() => showScreen('screen-password'), 400);
    } else {
      bar.style.width = progress + '%';
    }
  }, 60);
})();

/* ============================================================
   PASSWORD GATE
============================================================ */
let pwAttempts = 0;
function checkPassword() {
  const val  = $('pwInput').value.trim();
  const err  = $('pwError');
  const hint = $('pwHintMsg');

  if (val === '03071999') {
    err.textContent  = '';
    if (hint) { hint.textContent = ''; hint.classList.add('hidden'); }
    setTimeout(() => showScreen('screen-note'), 300);
    setTimeout(() => startTypewriter(), 800);
  } else {
    pwAttempts++;
    err.textContent = '❌ Mật khẩu không đúng rồi anh ơi!';
    $('pwInput').value = '';
    $('pwInput').focus();
    err.style.animation = 'none';
    requestAnimationFrame(() => { err.style.animation = ''; });

    if (hint) {
      if (pwAttempts === 3) {
        hint.textContent = '💡 Gợi ý: thử nghĩ đến một ngày đặc biệt của anh...';
        hint.classList.remove('hidden');
      } else if (pwAttempts === 4) {
        hint.textContent = '🤫 Thêm gợi ý: gồm 8 chữ số đó~';
      } else if (pwAttempts >= 5) {
        hint.textContent = '😅 Thôi em thương anh nên nói luôn: thử "03071999" đi anh!';
      }
    }
  }
}

$('pwInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') checkPassword();
});

/* ============================================================
   TYPEWRITER EFFECT
============================================================ */
function startTypewriter() {
  const container  = $('typewriterText');
  const fullText   = ' Báo động! Anh có cái này chưa xem nề, cần anh mở ra xem ngay lập tức liền 💌';
  let   i          = 0;

  const cursor = document.createElement('span');
  cursor.className = 'typewriter-cursor';
  container.appendChild(cursor);

  function type() {
    if (i < fullText.length) {
      cursor.insertAdjacentText('beforebegin', fullText[i]);
      i++;
      setTimeout(type, 65);
    } else {
      setTimeout(() => {
        cursor.remove();
        const btn = $('openVideoBtn');
        btn.classList.remove('hidden');
        btn.style.animation = 'fadeInUp 0.6s ease forwards';
      }, 400);
    }
  }
  type();
}

/* ============================================================
   VIDEO SCREEN
============================================================ */
function showVideoScreen() {
  showScreen('screen-video');
  const video = $('birthdayVideo');
  video.play().catch(() => {});

  video.addEventListener('ended', () => {
    $('videoEndMsg').classList.remove('hidden');
    startMusic();
  }, { once: true });
}

/* ============================================================
   PAGE 2 – FLIGHT MAP
============================================================ */
function initPage2() {
  generateStars();
  generateClouds();
  setTimeout(startFlightAnimation, 800);
}

function generateClouds() {
  const layer = $('cloudsLayer');
  if (!layer || layer.childElementCount > 0) return;
  const configs = [
    { w: 160, h: 45, top: '15%', dur: '28s', delay: '0s'   },
    { w: 220, h: 55, top: '35%', dur: '40s', delay: '-12s' },
    { w: 130, h: 35, top: '55%', dur: '22s', delay: '-6s'  },
    { w: 190, h: 50, top: '72%', dur: '35s', delay: '-20s' },
    { w: 100, h: 30, top: '20%', dur: '18s', delay: '-9s'  },
  ];
  configs.forEach(cfg => {
    const c = document.createElement('div');
    c.className = 'cloud';
    c.style.cssText = `width:${cfg.w}px;height:${cfg.h}px;top:${cfg.top};left:-200px;animation-duration:${cfg.dur};animation-delay:${cfg.delay}`;
    c.style.boxShadow = `${cfg.w*0.3}px -${cfg.h*0.4}px 0 ${cfg.h*0.1}px rgba(255,255,255,0.07),
                          ${cfg.w*0.6}px -${cfg.h*0.3}px 0 ${cfg.h*0.15}px rgba(255,255,255,0.05)`;
    layer.appendChild(c);
  });
}

function generateStars() {
  const bg = $('starsBg');
  if (bg.childElementCount > 0) return;
  for (let i = 0; i < 120; i++) {
    const d = document.createElement('div');
    d.className = 'star-dot';
    const size = Math.random() * 2.5 + 0.5;
    d.style.cssText = `
      width: ${size}px; height: ${size}px;
      left: ${Math.random() * 100}%;
      top:  ${Math.random() * 100}%;
      --dur: ${(Math.random() * 3 + 2).toFixed(1)}s;
      --delay: ${(Math.random() * 3).toFixed(1)}s;
      --max-op: ${(Math.random() * 0.6 + 0.2).toFixed(2)};
    `;
    bg.appendChild(d);
  }
}

function startFlightAnimation() {
  const svg      = $('mapSVG');
  const path     = $('flightPath');
  const airplane = $('airplane');
  const totalLen = path.getTotalLength();
  const duration = 4000;
  let   startTime = null;

  const stations = [
    { id: 'station-danang', pct: 0 },
    { id: 'station-saigon', pct: 1 },
  ];
  const stationsActivated = new Set();

  function frame(ts) {
    if (!startTime) startTime = ts;
    const elapsed = ts - startTime;
    const pct     = Math.min(elapsed / duration, 1);

    const pt = path.getPointAtLength(pct * totalLen);
    const delta = 3;
    const pct2  = Math.min((elapsed + delta) / duration, 1);
    const pt2   = path.getPointAtLength(pct2 * totalLen);
    const angle = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;

    airplane.setAttribute('x', pt.x);
    airplane.setAttribute('y', pt.y);
    airplane.setAttribute('transform', `rotate(${angle}, ${pt.x}, ${pt.y})`);

    stations.forEach(st => {
      if (!stationsActivated.has(st.id) && pct >= st.pct) {
        stationsActivated.add(st.id);
        activateStation(st.id);
      }
    });

    if (pct < 1) {
      requestAnimationFrame(frame);
    } else {
      setTimeout(() => {
        const btn = $('toPage3Btn');
        btn.classList.remove('hidden');
        btn.style.animation = 'fadeInUp 0.8s ease forwards';
      }, 600);
    }
  }

  requestAnimationFrame(frame);
}

function activateStation(id) {
  const g = $(id);
  g.classList.add('active');
  const ring = g.querySelector('.pulse-ring');
  ring.style.opacity = '1';

  let r = 10, op = 0.9;
  function pulseStep() {
    r  += 0.6;
    op -= 0.015;
    ring.setAttribute('r', r);
    ring.setAttribute('opacity', op);
    if (op > 0) requestAnimationFrame(pulseStep);
    else {
      ring.setAttribute('r', 10);
      ring.setAttribute('opacity', 0);
      setTimeout(() => { r = 10; op = 0.9; requestAnimationFrame(pulseStep); }, 400);
    }
  }
  requestAnimationFrame(pulseStep);
}

/* ============================================================
   PAGE 3 – TIMELINE
============================================================ */
function initPage3() {
  initFairyLights();
  setupIntersectionObserver();
  setupParallax();
  /* Không gọi setupBeforeAfterSlider nữa — đã thay bằng khung ảnh tĩnh */
}

/* ── FAIRY LIGHTS ──────────────────────────────────────────── */
function initFairyLights() {
  const container = $('fairyLights');
  if (!container || container.childElementCount > 0) return;

  const wire = document.createElement('div');
  wire.className = 'fairy-wire';
  container.appendChild(wire);

  const colors = ['#ff6b9d','#ffd700','#c084fc','#67e8f9','#ff9f7f','#a3e635'];
  const count  = Math.floor(container.offsetWidth / 40) + 2;

  for (let i = 0; i < count; i++) {
    const pct    = (i / (count - 1)) * 100;
    const color  = colors[i % colors.length];

    const thread = document.createElement('div');
    thread.className = 'fairy-thread';
    thread.style.cssText = `left:${pct}%;height:${12 + Math.sin(i) * 4}px`;
    container.appendChild(thread);

    const bulb = document.createElement('div');
    bulb.className = 'fairy-bulb';
    bulb.style.cssText = `
      left: ${pct}%;
      background: ${color};
      --color: ${color};
      --dur: ${(1.5 + Math.random() * 2).toFixed(1)}s;
      --delay: ${(Math.random() * 2).toFixed(1)}s;
    `;
    container.appendChild(bulb);
  }
}

function setupIntersectionObserver() {
  const items = document.querySelectorAll('.pw-row, .pw-ba-wrap, .tl-obs');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.classList.add('reveal');

        /* Stagger polaroid cards */
        const cards = el.querySelectorAll('.pw-card');
        cards.forEach((card, ci) => {
          card.style.transitionDelay = (ci * 120) + 'ms';
        });

        /* Animate words */
        const words = el.querySelectorAll('.pw-note .w, .tl-text .w');
        words.forEach((w, i) => {
          setTimeout(() => w.classList.add('lit'), i * 55 + 400);
        });

        obs.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  items.forEach(item => obs.observe(item));
}

function setupParallax() {
  const bg = $('timelineBg');
  const page3 = $('page3');

  page3.addEventListener('scroll', () => {
    const scrollPct = page3.scrollTop / (page3.scrollHeight - page3.clientHeight);
    const hue = Math.round(320 + scrollPct * 40);
    bg.style.background = `
      linear-gradient(
        160deg,
        hsl(${hue}, 60%, ${12 + scrollPct * 8}%) 0%,
        hsl(${hue + 20}, 50%, ${8 + scrollPct * 10}%) 50%,
        hsl(240, 70%, ${6 + scrollPct * 6}%) 100%
      )
    `;
  }, { passive: true });
}

/* ============================================================
   PAGE 4 – VIRTUAL ROOM
============================================================ */
let roomAnimRunning = false;

function initPage4() {
  setTimeout(() => {
    if (typeof confetti !== 'undefined') {
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { y: 0.4 },
        colors: ['#ff6b9d', '#ffd700', '#c0392b', '#9b59b6', '#ffffff'],
      });
    }
  }, 600);

  if (!roomAnimRunning) {
    roomAnimRunning = true;
    startRoomBackground();
  }
}

function startRoomBackground() {
  const canvas = $('roomBgCanvas');
  const ctx    = canvas.getContext('2d');

  function resize() {
    canvas.width  = canvas.offsetWidth  || window.innerWidth;
    canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const particles = [];

  function createStar() {
    return {
      type: 'star',
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      opacity: Math.random(),
      opacityDir: Math.random() > 0.5 ? 1 : -1,
      speed: Math.random() * 0.3 + 0.05,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    };
  }

  function createGift() {
    const emojis = ['🎁','🎀','🎊','🎈','🎂','🍰','💝','🌸','✨','⭐'];
    return {
      type: 'gift',
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      x: Math.random() * canvas.width,
      y: -40 - Math.random() * 80,
      size: Math.random() * 18 + 14,
      vx: (Math.random() - 0.5) * 1.4,
      vy: Math.random() * 1.4 + 0.9,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.06,
      opacity: 0.75 + Math.random() * 0.25,
    };
  }

  function createFirework() {
    const cx = Math.random() * canvas.width;
    const cy = Math.random() * (canvas.height * 0.6);
    const colors = ['#ff6b9d','#ffd700','#ff9f7f','#c084fc','#67e8f9','#fff'];
    const color  = colors[Math.floor(Math.random() * colors.length)];
    const count  = Math.floor(Math.random() * 16 + 12);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const speed = Math.random() * 4 + 2;
      particles.push({
        type: 'spark',
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 3.5 + 1.5,
        color,
        opacity: 1,
        decay: Math.random() * 0.018 + 0.014,
        gravity: 0.09,
      });
    }
  }

  for (let i = 0; i < 70; i++) particles.push(createStar());

  let giftTimer    = 0;
  let fireworkTimer = 0;

  function draw(ts) {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    giftTimer++;
    if (giftTimer > 50) { giftTimer = 0; particles.push(createGift()); }

    fireworkTimer++;
    if (fireworkTimer > 90) { fireworkTimer = 0; createFirework(); }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];

      if (p.type === 'star') {
        p.opacity += p.twinkleSpeed * p.opacityDir;
        if (p.opacity >= 1) { p.opacity = 1; p.opacityDir = -1; }
        if (p.opacity <= 0.05) { p.opacity = 0.05; p.opacityDir = 1; }
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        if (p.size > 2.5) {
          ctx.strokeStyle = 'rgba(255,255,255,0.4)';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x - p.size * 2.5, p.y);
          ctx.lineTo(p.x + p.size * 2.5, p.y);
          ctx.moveTo(p.x, p.y - p.size * 2.5);
          ctx.lineTo(p.x, p.y + p.size * 2.5);
          ctx.stroke();
        }
        ctx.restore();

      } else if (p.type === 'gift') {
        p.x += p.vx; p.y += p.vy; p.rot += p.rotSpeed;
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji, 0, 0);
        ctx.restore();
        if (p.y > canvas.height + 60) particles.splice(i, 1);

      } else if (p.type === 'spark') {
        p.x += p.vx; p.y += p.vy;
        p.vy += p.gravity;
        p.opacity -= p.decay;
        if (p.opacity <= 0) { particles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  draw();
}

/* ── LETTER POPUP ──────────────────────────────────────────── */
function openLetterPopup() {
  const popup = $('letterPopup');
  popup.classList.remove('hidden');

  setTimeout(() => {
    document.querySelectorAll('.hl-word').forEach((el, i) => {
      setTimeout(() => el.classList.add('lit'), i * 200);
    });
  }, 500);

  setTimeout(() => {
    if (typeof confetti !== 'undefined') {
      confetti({ particleCount: 60, spread: 80, origin: { y: 0.3 }, colors: ['#ff6b9d', '#ffd700', '#fff'] });
    }
  }, 300);
}

/* ── GIFT / SCRATCH POPUP ──────────────────────────────────── */
function openGiftPopup() {
  const popup = $('giftPopup');
  popup.classList.remove('hidden');
  setTimeout(initScratchCanvas, 100);
}

function closePopup(id) {
  $(id).classList.add('hidden');
}

/* ── SCRATCH CANVAS ────────────────────────────────────────── */
let scratchInitialized = false;
let scratchRevealed    = false;

function initScratchCanvas() {
  if (scratchInitialized) return;
  scratchInitialized = true;

  const canvas = $('scratchCanvas');
  const ctx    = canvas.getContext('2d');
  const wrap   = $('scratchWrap');

  const w = wrap.offsetWidth  || 380;
  const h = wrap.offsetHeight || 260;
  canvas.width  = w;
  canvas.height = h;
  canvas.style.width  = w + 'px';
  canvas.style.height = h + 'px';

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0,   '#bdc3c7');
  grad.addColorStop(0.3, '#d4af37');
  grad.addColorStop(0.6, '#bdc3c7');
  grad.addColorStop(1,   '#95a5a6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < w; i += 20) {
    for (let j = 0; j < h; j += 20) {
      ctx.fillText('✨', i, j + 14);
    }
  }

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.font = 'bold 20px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🪙 Cào Để Xem Quà Anh Nhé 🪙', w / 2, h / 2 - 12);
  ctx.font = '14px Nunito, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillText('Kéo ngón tay hoặc chuột', w / 2, h / 2 + 14);

  let isDrawing = false;

  function scratchAt(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.fill();
    checkScratchProgress(ctx, canvas);
  }

  canvas.addEventListener('mousedown',  e => { isDrawing = true;  scratchAt(...getXY(e, canvas)); });
  canvas.addEventListener('mousemove',  e => { if (isDrawing) scratchAt(...getXY(e, canvas)); });
  document.addEventListener('mouseup',  () => { isDrawing = false; });

  canvas.addEventListener('touchstart', e => { isDrawing = true;  scratchAt(...getTouchXY(e, canvas)); e.preventDefault(); }, { passive: false });
  canvas.addEventListener('touchmove',  e => { if (isDrawing) { scratchAt(...getTouchXY(e, canvas)); e.preventDefault(); } }, { passive: false });
  document.addEventListener('touchend', () => { isDrawing = false; });
}

function getXY(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  return [e.clientX - rect.left, e.clientY - rect.top];
}
function getTouchXY(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  return [e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top];
}

function checkScratchProgress(ctx, canvas) {
  if (scratchRevealed) return;

  const data    = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let   cleared = 0;
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] < 128) cleared++;
  }
  const total = (canvas.width * canvas.height) / 4;
  const pct   = (cleared / total) * 100;

  const prog = $('scratchProgress');
  if (pct < 45) {
    prog.textContent = `Đã cào ${Math.round(pct)}% — tiếp tục nào, dô dô! 💪`;
  }

  if (pct >= 45 && !scratchRevealed) {
    scratchRevealed = true;

    canvas.style.transition = 'opacity 0.9s ease';
    canvas.style.opacity    = '0';
    setTimeout(() => { canvas.style.display = 'none'; }, 900);

    prog.textContent = '🎉 Yarshhhh! 🎉';

    const videoWrap  = $('giftVideoWrap');
    const uploadZone = $('videoUploadZone');
    if (videoWrap && !videoWrap.classList.contains('hidden')) {
      const vid = $('giftVideo');
      if (vid) vid.play().catch(() => {});
    } else if (uploadZone) {
      uploadZone.style.background = 'linear-gradient(135deg, #2d0a4e, #4a1070)';
    }

    if (typeof confetti !== 'undefined') {
      const duration = 4000;
      const animEnd  = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };
      function randomInRange(min, max) { return Math.random() * (max - min) + min; }
      (function frame() {
        const timeLeft = animEnd - Date.now();
        if (timeLeft <= 0) return;
        const pc = 50 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount: pc, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: ['#ff6b9d','#ffd700','#ff9f7f','#c0392b','#9b59b6','#fff'] }));
        confetti(Object.assign({}, defaults, { particleCount: pc, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: ['#ff6b9d','#ffd700','#ff9f7f','#c0392b','#9b59b6','#fff'] }));
        requestAnimationFrame(frame);
      })();
    }

    startEmojiRain();
    setTimeout(showEnding, 11000);
  }
}

/* ── EMOJI RAIN ────────────────────────────────────────────── */
function startEmojiRain() {
  const emojis = ['🎉','🎊','🥳','🎈','🌸','💖','⭐','🎁','✨','🍰'];
  let count = 0;
  const maxCount = 60;

  function spawnEmoji() {
    if (count >= maxCount) return;
    count++;

    const el = document.createElement('div');
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.cssText = `
      position: fixed;
      top: -50px;
      left: ${Math.random() * 100}vw;
      font-size: ${16 + Math.random() * 20}px;
      pointer-events: none;
      z-index: 9998;
      animation: fall ${2 + Math.random() * 3}s linear forwards;
      opacity: 0.9;
    `;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
    setTimeout(spawnEmoji, 80);
  }

  if (!document.getElementById('fall-style')) {
    const style = document.createElement('style');
    style.id = 'fall-style';
    style.textContent = `
      @keyframes fall {
        0%   { transform: translateY(0) rotate(0deg);   opacity: 0.9; }
        100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
      }
    `;
    document.head.appendChild(style);
  }

  spawnEmoji();
}

/* ============================================================
   MUSIC
============================================================ */
function startMusic() {
  const audio = $('bgMusic');
  audio.volume = 0.35;
  audio.play().then(() => {
    musicPlaying = true;
    updateMusicBtn();
  }).catch(() => {});
}

function toggleMusic() {
  const audio = $('bgMusic');
  if (musicPlaying) {
    audio.pause();
    musicPlaying = false;
  } else {
    audio.play().catch(() => {});
    musicPlaying = true;
  }
  updateMusicBtn();
}

function updateMusicBtn() {
  const btn = $('musicBtn');
  if (musicPlaying) {
    btn.textContent = '🎵';
    btn.classList.add('playing');
  } else {
    btn.textContent = '🔇';
    btn.classList.remove('playing');
  }
}

/* ── GIFT VIDEO LOADER ─────────────────────────────────────── */
function loadGiftVideo(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  const url  = URL.createObjectURL(file);

  const vid  = $('giftVideo');
  const src  = $('giftVideoSrc');
  const wrap = $('giftVideoWrap');
  const zone = $('videoUploadZone');

  src.src  = url;
  src.type = file.type || 'video/mp4';
  vid.load();

  zone.style.display = 'none';
  wrap.classList.remove('hidden');

  if (scratchRevealed) {
    vid.play().catch(() => {});
  }
}

/* ============================================================
   ENDING SCREEN
============================================================ */
function showEnding() {
  const screen = $('endingScreen');
  if (!screen) return;
  screen.classList.remove('hidden');

  const starContainer = $('endingStars');
  if (starContainer && starContainer.childElementCount === 0) {
    for (let i = 0; i < 60; i++) {
      const s = document.createElement('div');
      s.className = 'star-dot';
      const size = Math.random() * 2.5 + 0.5;
      s.style.cssText = `
        width:${size}px;height:${size}px;
        left:${Math.random()*100}%; top:${Math.random()*100}%;
        --dur:${(Math.random()*3+2).toFixed(1)}s;
        --delay:${(Math.random()*3).toFixed(1)}s;
        --max-op:${(Math.random()*0.6+0.2).toFixed(2)};
      `;
      starContainer.appendChild(s);
    }
  }

  setTimeout(() => {
    if (typeof confetti !== 'undefined') {
      const end = Date.now() + 5000;
      const colors = ['#ff6b9d','#ffd700','#c084fc','#67e8f9','#fff'];
      (function burst() {
        if (Date.now() > end) return;
        confetti({ particleCount: 40, angle: 60,  spread: 55, origin: { x: 0 }, colors });
        confetti({ particleCount: 40, angle: 120, spread: 55, origin: { x: 1 }, colors });
        setTimeout(burst, 300);
      })();
    }
  }, 400);
}

function closeEnding() {
  $('endingScreen').classList.add('hidden');
}

function replayFromStart() {
  closeEnding();

  scratchInitialized = false;
  scratchRevealed    = false;
  musicPlaying        = false;
  $('bgMusic').pause();
  updateMusicBtn();

  document.querySelectorAll('#page1 .screen').forEach(s => s.classList.remove('active'));
  $('screen-loading').classList.add('active');

  const bar = $('progressBar');
  bar.style.width = '0%';
  $('typewriterText').textContent = '';
  $('openVideoBtn').classList.add('hidden');
  $('videoEndMsg').classList.add('hidden');
  $('pwInput').value = '';
  $('pwError').textContent = '';
  if ($('pwHintMsg')) {
    $('pwHintMsg').textContent = '';
    $('pwHintMsg').classList.add('hidden');
  }
  pwAttempts = 0;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $('page1').classList.add('active');
  currentPage = 1;

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.random() * 4 + 2;
    if (progress >= 100) {
      progress = 100;
      bar.style.width = '100%';
      clearInterval(interval);
      setTimeout(() => showScreen('screen-password'), 400);
    } else {
      bar.style.width = progress + '%';
    }
  }, 60);
}

/* ============================================================
   KEYBOARD NAVIGATION
============================================================ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    ['letterPopup','giftPopup'].forEach(id => {
      const el = $(id);
      if (el && !el.classList.contains('hidden')) el.classList.add('hidden');
    });
  }
});
