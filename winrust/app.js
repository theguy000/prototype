// Subtle pointer-follow glow on Bento cards
document.querySelectorAll('.bento-card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

// Preload all 4 real screenshots so tab switching never flashes blank
const SHOTS = {
  topbar: {
    img: 'https://raw.githubusercontent.com/HuhDept/WinRust/main/docs/screenshots/taskbar.webp',
    alt: 'Actual screenshot of WinRust taskbar and Bar settings in Ruby theme'
  },
  explorer: {
    img: 'https://raw.githubusercontent.com/HuhDept/WinRust/main/docs/screenshots/explorer.webp',
    alt: 'Actual screenshot of rust-explorer file manager in Ruby theme'
  },
  settings: {
    img: 'https://raw.githubusercontent.com/HuhDept/WinRust/main/docs/screenshots/settings.webp',
    alt: 'Actual screenshot of WinRust Settings window'
  },
  taskmgr: {
    img: 'https://raw.githubusercontent.com/HuhDept/WinRust/main/docs/screenshots/task-manager.webp',
    alt: 'Actual screenshot of rtaskmgr-win32 Task Manager'
  }
};

Object.values(SHOTS).forEach(s => {
  const pre = new Image();
  pre.src = s.img;
});

document.querySelectorAll('[data-shot]').forEach(tab => {
  tab.addEventListener('click', () => {
    const key = tab.getAttribute('data-shot');
    const s = SHOTS[key];
    if (!s) return;
    document.querySelectorAll('[data-shot]').forEach(t => {
      const active = t === tab;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const img = document.getElementById('shotImg');
    img.classList.add('fade');
    setTimeout(() => {
      img.src = s.img;
      img.alt = s.alt;
      img.classList.remove('fade');
    }, 120);
  });
});

// Interactive Live Benchmark Race Arena
(function initBenchmarkArena() {
  const stage = document.getElementById('raceStage');
  if (!stage) return;

  const BENCHMARKS = {
    search: {
      mode: 'race',
      mult: '185',
      label: 'faster full C: drive search',
      sub: 'Direct NTFS MFT index vs Windows dir /s on the same NVMe drive.',
      rustTarget: 45, stockTarget: 8340,
      rustDur: 130, stockDur: 2400,
      fmt: v => Math.round(v).toLocaleString('en-US') + ' ms'
    },
    zip: {
      mode: 'race',
      mult: '64',
      label: 'faster 5,000-file ZIP compression',
      sub: 'Built-in multi-core archive engine vs stock Windows Explorer ZIP.',
      rustTarget: 0.75, stockTarget: 48.4,
      rustDur: 160, stockDur: 2400,
      fmt: v => v.toFixed(v < 1 ? 2 : 1) + ' s'
    },
    memory: {
      mode: 'scale',
      mult: '8',
      label: 'lighter full desktop shell memory',
      sub: 'topbar + rust-explorer + rs-shell + reshell vs stock explorer.exe.',
      rustTarget: 46, stockTarget: 366,
      rustPct: 12.6, stockPct: 100,
      fmt: v => Math.round(v) + ' MB'
    },
    folder: {
      mode: 'race',
      mult: '7',
      label: 'faster cold folder window open',
      sub: 'Median across 5 cold runs opening a directory window.',
      rustTarget: 60, stockTarget: 420,
      rustDur: 260, stockDur: 1820,
      fmt: v => Math.round(v) + ' ms'
    },
    copy: {
      mode: 'race',
      mult: '7',
      label: 'faster small-file SSD copy',
      sub: 'Copying 5,000 small files (~160 MB payload) on NVMe SSD.',
      rustTarget: 2.3, stockTarget: 16.3,
      rustDur: 280, stockDur: 1960,
      fmt: v => v.toFixed(1) + ' s'
    },
    explorerbin: {
      mode: 'scale',
      mult: '2.6',
      label: 'smaller File Manager binary',
      sub: 'rust-explorer with built-in ZIP and 7z vs stock Windows Explorer.',
      rustTarget: 1284, stockTarget: 3280,
      rustPct: 39.1, stockPct: 100,
      fmt: v => Math.round(v).toLocaleString('en-US') + ' KB'
    },
    taskmgrbin: {
      mode: 'scale',
      mult: '4.9',
      label: 'smaller Task Manager binary',
      sub: 'Native Win32 rtaskmgr-win32 replacing stock taskmgr.exe.',
      rustTarget: 1186, stockTarget: 5791,
      rustPct: 20.5, stockPct: 100,
      fmt: v => Math.round(v).toLocaleString('en-US') + ' KB'
    }
  };

  const multEl = document.getElementById('raceMult');
  const labelEl = document.getElementById('raceLabel');
  const subEl = document.getElementById('raceSub');
  const rustBar = document.getElementById('raceRustBar');
  const stockBar = document.getElementById('raceStockBar');
  const rustVal = document.getElementById('raceRustVal');
  const stockVal = document.getElementById('raceStockVal');
  const doneBadge = document.getElementById('raceDoneBadge');
  const replayBtn = document.getElementById('raceReplayBtn');

  let activeKey = 'search';
  let rafId = null;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setStatic(b) {
    if (b.mode === 'race') {
      rustBar.style.width = '100%';
      stockBar.style.width = '100%';
      doneBadge.textContent = 'Done';
      doneBadge.classList.add('show');
    } else {
      rustBar.style.width = b.rustPct + '%';
      stockBar.style.width = b.stockPct + '%';
      doneBadge.textContent = b.rustPct.toFixed(1) + '% of stock';
      doneBadge.classList.add('show');
    }
    rustVal.textContent = b.fmt(b.rustTarget);
    stockVal.textContent = b.fmt(b.stockTarget);
  }

  function runAnimation(key) {
    cancelAnimationFrame(rafId);
    const b = BENCHMARKS[key];
    if (!b) return;
    activeKey = key;

    multEl.innerHTML = b.mult + '<span>x</span>';
    labelEl.textContent = b.label;
    subEl.textContent = b.sub;
    replayBtn.querySelector('span').textContent = b.mode === 'race' ? 'Replay race' : 'Replay comparison';

    document.querySelectorAll('[data-bench]').forEach(el => {
      const isMatch = el.getAttribute('data-bench') === key;
      el.classList.toggle('active', isMatch);
      if (el.getAttribute('role') === 'tab') el.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });

    if (reduced) {
      setStatic(b);
      return;
    }

    doneBadge.classList.remove('show');
    rustBar.style.width = '0%';
    stockBar.style.width = '0%';
    const start = performance.now();

    function frame(now) {
      const elapsed = now - start;
      if (b.mode === 'race') {
        const rp = Math.min(1, elapsed / b.rustDur);
        const sp = Math.min(1, elapsed / b.stockDur);
        const re = 1 - Math.pow(1 - rp, 2.2);
        const se = 1 - Math.pow(1 - sp, 1.4);
        rustBar.style.width = (re * 100).toFixed(2) + '%';
        stockBar.style.width = (se * 100).toFixed(2) + '%';
        rustVal.textContent = b.fmt(b.rustTarget * rp);
        stockVal.textContent = b.fmt(b.stockTarget * sp);
        if (rp >= 1) {
          doneBadge.textContent = 'Done';
          doneBadge.classList.add('show');
        }
        if (sp < 1) rafId = requestAnimationFrame(frame);
        else {
          rustVal.textContent = b.fmt(b.rustTarget);
          stockVal.textContent = b.fmt(b.stockTarget);
        }
      } else {
        const p = Math.min(1, elapsed / 750);
        const eased = 1 - Math.pow(1 - p, 3);
        rustBar.style.width = (b.rustPct * eased).toFixed(2) + '%';
        stockBar.style.width = (b.stockPct * eased).toFixed(2) + '%';
        rustVal.textContent = b.fmt(b.rustTarget * eased);
        stockVal.textContent = b.fmt(b.stockTarget * eased);
        if (p < 1) rafId = requestAnimationFrame(frame);
        else setStatic(b);
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-bench]').forEach(el => {
    el.addEventListener('click', () => runAnimation(el.getAttribute('data-bench')));
  });
  replayBtn.addEventListener('click', () => runAnimation(activeKey));

  if ('IntersectionObserver' in window && !reduced) {
    setStatic(BENCHMARKS[activeKey]);
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        runAnimation(activeKey);
        io.disconnect();
      }
    }, { threshold: 0.25 });
    io.observe(stage);
  } else {
    setStatic(BENCHMARKS[activeKey]);
  }
})();

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

function copyText(txt) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast('Copied to clipboard')).catch(() => fallbackCopy(txt));
  } else {
    fallbackCopy(txt);
  }
}

function fallbackCopy(txt) {
  const ta = document.createElement('textarea');
  ta.value = txt;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); showToast('Copied to clipboard'); } catch (e) {}
  ta.remove();
}

// Mobile menu
const menuBtn = document.getElementById('menuBtn');
const mobileNav = document.getElementById('mobileNav');
menuBtn.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
});
mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mobileNav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
}));

// Try modal
const tryModal = document.getElementById('tryModal');
const openTryBtn = document.getElementById('openTryBtn');
const closeTryBtn = document.getElementById('closeTryBtn');
const copyTryCmdBtn = document.getElementById('copyTryCmdBtn');
const tryToBenchLink = document.getElementById('tryToBenchLink');

function closeTryModal() { tryModal.classList.remove('open'); }
openTryBtn.addEventListener('click', () => { tryModal.classList.add('open'); closeTryBtn.focus(); });
closeTryBtn.addEventListener('click', closeTryModal);
tryToBenchLink.addEventListener('click', closeTryModal);
tryModal.addEventListener('click', e => { if (e.target === tryModal) closeTryModal(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && tryModal.classList.contains('open')) closeTryModal();
});
copyTryCmdBtn.addEventListener('click', () => copyText('plugin-launcher install all rust-explorer --yes'));

// GitHub Contribution Scoreboard + Live Stats Refresh
(function initGhScoreboard() {
  const grid = document.getElementById('ghBoardGrid');
  if (!grid) return;

  const ROWS = 7;
  const COLS = 43;
  const FONT = {
    '0': ['01110','10001','10011','10101','11001','10001','01110'],
    '1': ['00100','01100','00100','00100','00100','00100','01110'],
    '2': ['01110','10001','00001','00110','01000','10000','11111'],
    '3': ['11110','00001','00001','01110','00001','00001','11110'],
    '4': ['00010','00110','01010','10010','11111','00010','00010'],
    '5': ['11111','10000','11110','00001','00001','10001','01110'],
    '6': ['01110','10000','11110','10001','10001','10001','01110'],
    '7': ['11111','00001','00010','00100','01000','01000','01000'],
    '8': ['01110','10001','10001','01110','10001','10001','01110'],
    '9': ['01110','10001','10001','01111','00001','00010','01100'],
    ',': ['00','00','00','00','00','01','10'],
    '.': ['00','00','00','00','00','11','11'],
    'V': ['10001','10001','10001','10001','10001','01010','00100'],
    'S': ['01111','10000','10000','01110','00001','00001','11110'],
    'T': ['11111','00100','00100','00100','00100','00100','00100'],
    'A': ['01110','10001','10001','11111','10001','10001','10001'],
    'R': ['11110','10001','10001','11110','10100','10010','10001'],
    'F': ['11111','10000','10000','11110','10000','10000','10000'],
    'O': ['01110','10001','10001','10001','10001','10001','01110'],
    'K': ['10001','10010','10100','11000','10100','10010','10001'],
    ' ': ['00','00','00','00','00','00','00'],
    '*': ['00100','00100','11111','01110','01010','10001','00000']
  };

  let slides = ['* 7,655', '552 FORKS', 'V0.8.7'];
  const cells = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const el = document.createElement('div');
      el.className = 'gh-cell';
      grid.appendChild(el);
      cells.push(el);
    }
  }

  function buildMatrix(str) {
    const glyphs = str.toUpperCase().split('').map(ch => FONT[ch] || FONT[' ']);
    const totalW = glyphs.reduce((acc, g) => acc + g[0].length, 0) + Math.max(0, glyphs.length - 1);
    const startCol = Math.max(0, Math.floor((COLS - totalW) / 2));
    const endCol = startCol + totalW - 1;

    const mat = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => {
        if (c >= startCol - 3 && c <= endCol + 3) return 0;
        const hash = (r * 37 + c * 19 + str.length * 11) % 23;
        return (hash === 0 || hash === 11) ? 1 : 0;
      })
    );

    let col = startCol;
    for (const g of glyphs) {
      const w = g[0].length;
      for (let r = 0; r < ROWS; r++) {
        for (let x = 0; x < w; x++) {
          if (g[r][x] === '1' && col + x < COLS) {
            mat[r][col + x] = (r === 0 || r === 6) ? 3 : 4;
          }
        }
      }
      col += w + 1;
    }
    return mat;
  }

  let idx = 0;
  let flipTimer = null;

  function renderSlide(slideIdx, animate) {
    idx = slideIdx % slides.length;
    const mat = buildMatrix(slides[idx]);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const el = cells[r * COLS + c];
        const lv = mat[r][c];
        const delay = c * 15 + r * 11;
        if (animate) {
          el.classList.remove('flip');
          void el.offsetWidth;
          el.style.animationDelay = delay + 'ms';
          el.classList.add('flip');
          setTimeout(() => {
            el.className = 'gh-cell' + (lv ? ' lv' + lv : '') + ' flip';
          }, delay + 170);
        } else {
          el.className = 'gh-cell' + (lv ? ' lv' + lv : '');
        }
      }
    }
  }

  function startCycle() {
    clearInterval(flipTimer);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    flipTimer = setInterval(() => renderSlide(idx + 1, true), 5200);
  }

  function advance() {
    clearInterval(flipTimer);
    renderSlide(idx + 1, true);
    startCycle();
  }

  grid.addEventListener('click', advance);
  grid.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); }
  });

  renderSlide(0, false);
  setTimeout(() => renderSlide(0, true), 450);
  startCycle();

  // Live GitHub stats refresh (public CORS-enabled API with fallback)
  Promise.all([
    fetch('https://api.github.com/repos/HuhDept/WinRust').then(r => r.ok ? r.json() : null).catch(() => null),
    fetch('https://api.github.com/repos/HuhDept/WinRust/releases/latest').then(r => r.ok ? r.json() : null).catch(() => null)
  ]).then(([repo, rel]) => {
    if (repo && typeof repo.stargazers_count === 'number') {
      const stars = repo.stargazers_count;
      const forks = repo.forks_count || 552;
      const shortStars = stars >= 1000 ? (stars / 1000).toFixed(1) + 'K' : String(stars);
      document.getElementById('navStarCount').textContent = shortStars;
      document.getElementById('mobileGhLink').textContent = 'GitHub (' + shortStars + ')';
      slides[0] = '* ' + stars.toLocaleString('en-US');
      slides[1] = forks.toLocaleString('en-US') + ' FORKS';
    }
    if (rel && rel.tag_name) {
      const tag = rel.tag_name;
      document.getElementById('navDownloadBtn').textContent = 'Download ' + tag;
      document.getElementById('finalDlText').textContent = 'Download WinRust.exe (' + tag + ')';
      slides[2] = tag.toUpperCase();
    }
  }).catch(() => {});
})();


// Scroll Progress Bar, Hero Stage Parallax & Varied Component Scroll Animations
(function initScrollAnimations() {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scrollProgress');
  const stageFrame = document.querySelector('.stage-frame');

  // Continuous scroll progress + subtle hero stage depth
  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / docH));
      if (progressBar) progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

      if (stageFrame && !reduced) {
        const y = Math.min(window.scrollY, 700);
        const shift = (y * 0.035).toFixed(1);
        const scale = (1 - (y / 700) * 0.018).toFixed(4);
        stageFrame.style.transform = 'translate3d(0,' + shift + 'px,0) scale(' + scale + ')';
      }
      scrollTicking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (reduced || !('IntersectionObserver' in window)) return;

  function tag(el, type, delayMs) {
    if (!el) return;
    el.setAttribute('data-reveal', type);
    if (delayMs) el.style.setProperty('--rev-delay', delayMs + 'ms');
  }

  // Components section: heading blur-lift, top 2 split left/right, bottom 3 upward cascade
  tag(document.querySelector('#platform .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('#platform .sec-sub'), 'up', 80);
  const bentoCards = document.querySelectorAll('#bentoGrid .bento-card');
  if (bentoCards[0]) tag(bentoCards[0], 'left', 40);
  if (bentoCards[1]) tag(bentoCards[1], 'right', 120);
  for (let i = 2; i < bentoCards.length; i++) {
    tag(bentoCards[i], 'up', (i - 2) * 85);
  }

  // Benchmarks section: heading blur-lift, pill wave, race stage zoom-up
  tag(document.querySelector('#benchmarks .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('#benchmarks .sec-sub'), 'up', 70);
  document.querySelectorAll('#benchmarks .bench-tab').forEach((tab, i) => {
    tag(tab, 'pill', 60 + i * 45);
  });
  tag(document.getElementById('raceStage'), 'zoom', 110);

  // Open Source section: heading blur-lift, scoreboard zoom-settle, 4 hairline spec columns stagger
  tag(document.querySelector('#opensource .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('#opensource .sec-sub'), 'up', 75);
  tag(document.querySelector('#opensource .gh-board-card'), 'zoom', 100);
  document.querySelectorAll('#opensource .oss-spec-item').forEach((item, i) => {
    tag(item, 'up', 60 + i * 75);
  });

  // Final CTA section: 3-beat rise
  tag(document.querySelector('.final-cta .sec-title'), 'fade-blur', 0);
  tag(document.querySelector('.final-cta .sec-sub'), 'up', 85);
  tag(document.querySelector('.final-cta .hero-cta'), 'up', 165);

  document.documentElement.classList.add('js-scroll-ready');

  const targets = document.querySelectorAll('[data-reveal]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => io.observe(el));
})();

// Paper Design MeshGradient (@paper-design/shaders@0.0.84 via jsDelivr, with exact Paper GLSL WebGL2 fallback)
(function initPaperMeshGradient() {
  const mount = document.getElementById('heroMeshMount');
  if (!mount) return;

  const PARAMS = {
    colors: ['#0b0e18', '#1b4fd8', '#d94e1f', '#3b2a8f'],
    speed: 0.45,
    scale: 0.85,
    distortion: 0.75,
    swirl: 0.35,
    grainMixer: 0.12,
    grainOverlay: 0.08,
    rotation: 215
  };
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const effectiveSpeed = reducedMotion ? 0 : PARAMS.speed;

  // Fallback: exact verbatim Paper Design MeshGradient WebGL2 shader (Apache-2.0)
  function mountPaperFallback() {
    const canvas = document.createElement('canvas');
    mount.innerHTML = '';
    mount.appendChild(canvas);
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) return;

    const vsSrc = `#version 300 es
precision mediump float;
layout(location = 0) in vec4 a_position;
uniform vec2 u_resolution;
uniform float u_scale;
uniform float u_rotation;
out vec2 v_objectUV;
vec2 rotate2d(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
void main() {
  gl_Position = a_position;
  vec2 uv = a_position.xy * 0.5;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  if (aspect > 1.0) { uv.y /= aspect; } else { uv.x *= aspect; }
  uv = rotate2d(uv, u_rotation * 3.14159265359 / 180.0);
  uv /= max(u_scale, 0.01);
  v_objectUV = uv;
}`;

    const fsSrc = `#version 300 es
precision mediump float;
uniform float u_time;
uniform vec4 u_colors[10];
uniform float u_colorsCount;
uniform float u_distortion;
uniform float u_swirl;
uniform float u_grainMixer;
uniform float u_grainOverlay;
in vec2 v_objectUV;
out vec4 fragColor;

vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}
float hash21(vec2 p) {
  p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
  p += dot(p, p + 19.19);
  return fract(p.x * p.y);
}
float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}
float noise(vec2 n, vec2 seedOffset) { return valueNoise(n + seedOffset); }
vec2 getPosition(int i, float t) {
  float a = float(i) * .37;
  float b = .6 + fract(float(i) / 3.) * .9;
  float c = .8 + fract(float(i + 1) / 4.);
  float x = sin(t * b + a);
  float y = cos(t * c + a * 1.5);
  return .5 + .5 * vec2(x, y);
}
void main() {
  vec2 uv = v_objectUV;
  uv += .5;
  vec2 grainUV = uv * 1000.;
  float mixerGrain = 0.;
  if (u_grainMixer > 0.) {
    mixerGrain = .4 * u_grainMixer * (noise(grainUV, vec2(0.)) - .5);
  }
  const float firstFrameOffset = 41.5;
  float t = .5 * (u_time + firstFrameOffset);
  float radius = smoothstep(0., 1., length(uv - .5));
  float center = 1. - radius;
  for (float i = 1.; i <= 2.; i++) {
    uv.x += u_distortion * center / i * sin(t + i * .4 * smoothstep(.0, 1., uv.y)) * cos(.2 * t + i * 2.4 * smoothstep(.0, 1., uv.y));
    uv.y += u_distortion * center / i * cos(t + i * 2. * smoothstep(.0, 1., uv.x));
  }
  vec2 uvRotated = uv - vec2(.5);
  float angle = 3. * u_swirl * radius;
  uvRotated = rotate(uvRotated, -angle) + vec2(.5);
  vec3 color = vec3(0.);
  float opacity = 0.;
  float totalWeight = 0.;
  for (int i = 0; i < 10; i++) {
    if (i >= int(u_colorsCount)) break;
    vec2 pos = getPosition(i, t) + mixerGrain;
    vec3 colorFraction = u_colors[i].rgb * u_colors[i].a;
    float opacityFraction = u_colors[i].a;
    float dist = pow(length(uvRotated - pos), 3.5);
    float weight = 1. / (dist + 1e-3);
    color += colorFraction * weight;
    opacity += opacityFraction * weight;
    totalWeight += weight;
  }
  color /= max(1e-4, totalWeight);
  opacity /= max(1e-4, totalWeight);
  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);
    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));
    opacity += .5 * grainOverlayStrength;
  }
  fragColor = vec4(color, clamp(opacity, 0., 1.));
}`;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    }
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const colorsFlat = new Float32Array(40);
    PARAMS.colors.slice(0, 10).forEach((hex, idx) => {
      const clean = hex.replace('#', '');
      const num = parseInt(clean, 16);
      colorsFlat.set([((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255, 1], idx * 4);
    });
    gl.uniform4fv(gl.getUniformLocation(prog, 'u_colors'), colorsFlat);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_colorsCount'), Math.min(PARAMS.colors.length, 10));
    gl.uniform1f(gl.getUniformLocation(prog, 'u_scale'), PARAMS.scale);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_rotation'), PARAMS.rotation);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_distortion'), PARAMS.distortion);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_swirl'), PARAMS.swirl);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_grainMixer'), PARAMS.grainMixer);
    gl.uniform1f(gl.getUniformLocation(prog, 'u_grainOverlay'), PARAMS.grainOverlay);

    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    let rafId = null;
    const startTs = performance.now();

    function draw(now) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(mount.clientWidth * dpr));
      const h = Math.max(1, Math.floor(mount.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, ((now - startTs) * 0.001) * effectiveSpeed);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (effectiveSpeed > 0 && !document.hidden) rafId = requestAnimationFrame(draw);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else if (effectiveSpeed > 0) { cancelAnimationFrame(rafId); rafId = requestAnimationFrame(draw); }
    });
    draw(startTs);
  }

  // Primary: load official @paper-design/shaders@0.0.84 from jsDelivr
  import('https://cdn.jsdelivr.net/npm/@paper-design/shaders@0.0.84/dist/index.js')
    .then(mod => {
      const { ShaderMount, meshGradientFragmentShader, getShaderColorFromString, ShaderFitOptions } = mod;
      const colors = PARAMS.colors.map(c => getShaderColorFromString(c));
      new ShaderMount(
        mount,
        meshGradientFragmentShader,
        {
          u_colors: colors,
          u_colorsCount: colors.length,
          u_distortion: PARAMS.distortion,
          u_swirl: PARAMS.swirl,
          u_grainMixer: PARAMS.grainMixer,
          u_grainOverlay: PARAMS.grainOverlay,
          u_fit: ShaderFitOptions.cover,
          u_scale: PARAMS.scale,
          u_rotation: PARAMS.rotation,
          u_originX: 0.5,
          u_originY: 0.5,
          u_offsetX: 0,
          u_offsetY: 0,
          u_worldWidth: 1280,
          u_worldHeight: 720
        },
        undefined,
        effectiveSpeed
      );
    })
    .catch(() => {
      mountPaperFallback();
    });
})();
