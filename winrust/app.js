// Subtle pointer-follow emerald rim light on Bento cards
document.querySelectorAll('.bento-card').forEach(card => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

// Real screenshot Studio tabs
const SHOTS = {
  topbar: {
    bin: 'topbar.exe', key: 'Ctrl+Alt+T', stat: '7.7 MB RAM / 0.05% idle CPU',
    img: 'https://raw.githubusercontent.com/Lemxy/WinRust/main/docs/screenshots/taskbar.webp',
    alt: 'Actual screenshot of WinRust taskbar and Bar settings in Ruby theme',
    desc: '<strong>topbar + reshell:</strong> Windows 11-style bar with live theme switching, multi-monitor trays, notifications, and automatic Explorer recovery.'
  },
  explorer: {
    bin: 'rust-explorer.exe', key: 'Win+E', stat: '60 ms folder open / 1,284 KB binary',
    img: 'https://raw.githubusercontent.com/Lemxy/WinRust/main/docs/screenshots/explorer.webp',
    alt: 'Actual screenshot of rust-explorer file manager in Ruby theme',
    desc: '<strong>rust-explorer:</strong> Tabbed file manager with WSL and OneDrive sidebar, 7x faster SSD small-file copy, and built-in all-core ZIP/7z engine.'
  },
  run: {
    bin: 'rs-launcher.exe', key: 'Alt+Space / Win+R', stat: '45 ms C: search / 1.4 MB RAM',
    img: 'https://raw.githubusercontent.com/Lemxy/WinRust/main/docs/screenshots/run.webp',
    alt: 'Actual screenshot of WinRust Run and NTFS search window',
    desc: '<strong>rust-search:</strong> Direct NTFS MFT search across all drives, Run mode with Tab completion, inline calculator, kill command, and sandboxed Mod Store.'
  },
  taskmgr: {
    bin: 'rtaskmgr-win32.exe', key: 'Ctrl+Shift+Esc', stat: '1,186 KB binary (4.9x smaller)',
    img: 'https://raw.githubusercontent.com/Lemxy/WinRust/main/docs/screenshots/task-manager.webp',
    alt: 'Actual screenshot of rtaskmgr-win32 Task Manager',
    desc: '<strong>rtaskmgr-win32:</strong> Redirects taskmgr.exe cleanly via IFEO. Includes Startup boot-impact timings, DPC latency diagnostics, and reversible Game/Work profiles.'
  }
};

document.querySelectorAll('[data-shot]').forEach(tab => {
  tab.addEventListener('click', () => {
    const key = tab.getAttribute('data-shot');
    const s = SHOTS[key];
    document.querySelectorAll('[data-shot]').forEach(t => {
      t.classList.toggle('active', t === tab);
      t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
    });
    const img = document.getElementById('shotImg');
    img.classList.add('fade');
    setTimeout(() => {
      img.src = s.img;
      img.alt = s.alt;
      document.getElementById('shotBin').textContent = s.bin;
      document.getElementById('shotStat').textContent = s.stat;
      document.getElementById('shotDesc').innerHTML = s.desc;
      img.classList.remove('fade');
    }, 140);
  });
});

// PowerShell CLI switcher + copy
const CLI_SNIPPETS = {
  install: {
    raw: 'plugin-launcher install all rust-explorer --yes',
    html: '<span class="tk-c"># Install default components plus rust-explorer in dependency order</span>\n<span class="tk-k">plugin-launcher</span> install <span class="tk-s">all rust-explorer --yes</span>'
  },
  dryrun: {
    raw: 'plugin-launcher install rust-explorer topbar --dry-run --json',
    html: '<span class="tk-c"># Preview install order and warnings as JSON without touching Windows</span>\n<span class="tk-k">plugin-launcher</span> install <span class="tk-s">rust-explorer topbar --dry-run --json</span>'
  },
  update: {
    raw: 'plugin-launcher update all',
    html: '<span class="tk-c"># Reinstall updated binaries while preserving your settings and saved Windows values</span>\n<span class="tk-k">plugin-launcher</span> update <span class="tk-s">all</span>'
  },
  hash: {
    raw: 'Get-FileHash WinRust.exe',
    html: '<span class="tk-c"># Compare SHA256 against manifest.txt from the same GitHub release</span>\n<span class="tk-k">Get-FileHash</span> <span class="tk-s">WinRust.exe</span>'
  },
  rollback: {
    raw: 'plugin-launcher rollback --yes',
    html: '<span class="tk-c"># Uninstall WinRust and restore all saved Windows services and taskbar settings</span>\n<span class="tk-k">plugin-launcher</span> rollback <span class="tk-s">--yes</span>'
  }
};

let activeCli = 'install';
document.querySelectorAll('[data-cli]').forEach(btn => {
  btn.addEventListener('click', () => {
    activeCli = btn.getAttribute('data-cli');
    document.querySelectorAll('[data-cli]').forEach(b => b.classList.toggle('active', b === btn));
    document.getElementById('cliPre').innerHTML = CLI_SNIPPETS[activeCli].html;
  });
});

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__t);
  window.__t = setTimeout(() => el.classList.remove('show'), 2000);
}

document.getElementById('copyCliBtn').addEventListener('click', () => {
  const txt = CLI_SNIPPETS[activeCli].raw;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast('Copied to clipboard')).catch(() => fallbackCopy(txt));
  } else {
    fallbackCopy(txt);
  }
});

function fallbackCopy(txt) {
  const ta = document.createElement('textarea');
  ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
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
  mobileNav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
}));

// Try modal
const tryModal = document.getElementById('tryModal');
const openTryBtn = document.getElementById('openTryBtn');
const closeTryBtn = document.getElementById('closeTryBtn');
const copyTryCmdBtn = document.getElementById('copyTryCmdBtn');
const tryToStudioLink = document.getElementById('tryToStudioLink');

function closeTryModal() {
  tryModal.classList.remove('open');
}
openTryBtn.addEventListener('click', () => {
  tryModal.classList.add('open');
  closeTryBtn.focus();
});
closeTryBtn.addEventListener('click', closeTryModal);
tryToStudioLink.addEventListener('click', closeTryModal);
tryModal.addEventListener('click', (e) => {
  if (e.target === tryModal) closeTryModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && tryModal.classList.contains('open')) closeTryModal();
});
copyTryCmdBtn.addEventListener('click', () => {
  const txt = 'plugin-launcher install all rust-explorer --yes';
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast('Copied to clipboard')).catch(() => fallbackCopy(txt));
  } else {
    fallbackCopy(txt);
  }
});

// GitHub Contribution-Graph Scoreboard (click squares to flip, or auto-flip)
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

  const SLIDES = ['* 6,237', '434 FORKS', 'V0.8.5'];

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
    const glyphs = str.split('').map(ch => FONT[ch] || FONT[' ']);
    const totalW = glyphs.reduce((acc, g) => acc + g[0].length, 0) + Math.max(0, glyphs.length - 1);
    const startCol = Math.max(0, Math.floor((COLS - totalW) / 2));
    const endCol = startCol + totalW - 1;

    // Sparse ambient commits strictly outside a 3-column clear margin around the digits
    const mat = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => {
        if (c >= startCol - 3 && c <= endCol + 3) return 0;
        const hash = ((r * 37 + c * 19 + str.length * 11) % 23);
        if (hash === 0 || hash === 11) return 1;
        return 0;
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
    idx = slideIdx % SLIDES.length;
    const mat = buildMatrix(SLIDES[idx]);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const el = cells[r * COLS + c];
        const lv = mat[r][c];
        const delay = c * 16 + r * 12;
        if (animate) {
          el.classList.remove('flip');
          void el.offsetWidth;
          el.style.animationDelay = delay + 'ms';
          el.classList.add('flip');
          setTimeout(() => {
            el.className = 'gh-cell' + (lv ? ' lv' + lv : '') + ' flip';
          }, delay + 180);
        } else {
          el.className = 'gh-cell' + (lv ? ' lv' + lv : '');
        }
      }
    }
  }

  function advance() {
    clearInterval(flipTimer);
    renderSlide(idx + 1, true);
    startCycle();
  }

  grid.addEventListener('click', advance);
  grid.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advance();
    }
  });

  function startCycle() {
    clearInterval(flipTimer);
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    flipTimer = setInterval(() => renderSlide(idx + 1, true), 5200);
  }

  renderSlide(0, false);
  setTimeout(() => renderSlide(0, true), 450);
  startCycle();
})();
