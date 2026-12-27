(() => {
  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isEn = false;
  let phoneHidden = false;
  let isLocked = false;
  let miniHidden = false;
  let timerHandle = null;

  // Save Arabic originals for bilingual toggle
  const textEls = [...document.querySelectorAll('[data-en]')];
  const htmlEls = [...document.querySelectorAll('[data-en-html]')];
  const placeholderEls = [...document.querySelectorAll('[data-en-placeholder]')];

  textEls.forEach((el) => {
    el.dataset.ar = el.textContent;
  });
  htmlEls.forEach((el) => {
    el.dataset.arHtml = el.innerHTML;
  });
  placeholderEls.forEach((el) => {
    el.dataset.arPlaceholder = el.getAttribute('placeholder') || '';
  });

  const phone = $('phone');
  const stage = $('stage');
  const miniPhone = $('miniPhone');
  const matchBtn = $('matchBtn');
  const miniHideBtn = $('miniHideBtn');
  const lockToggle = $('lockToggle');
  const langToggle = $('langToggle');
  const phoneToast = $('phoneToast');
  const toastEl = $('toast');

  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function updateDynamicLabels() {
    matchBtn.textContent = phoneHidden
      ? isEn ? 'Match over, bring it back' : 'خلصت المباراة، رجّعه'
      : isEn ? 'Start the match' : 'ابدأ المباراة';
    matchBtn.setAttribute('aria-pressed', String(phoneHidden));

    miniHideBtn.textContent = miniHidden
      ? isEn ? 'Show phone' : 'إظهار التليفون'
      : isEn ? 'Test hide shortcut' : 'جرّب الإخفاء';
    miniHideBtn.setAttribute('aria-pressed', String(miniHidden));

    lockToggle.textContent = isLocked
      ? isEn ? 'Home screen' : 'الشاشة الرئيسية'
      : isEn ? 'Lock screen' : 'شاشة القفل';

    $('timerStart').textContent = timerHandle
      ? isEn ? 'Pause' : 'إيقاف'
      : isEn ? 'Start' : 'ابدأ';

    langToggle.textContent = isEn ? 'العربية' : 'English';

    document.title = isEn
      ? 'GamePocket Gold — Your phone, inside your game night'
      : 'GamePocket Gold — تليفونك في قلب سهرة اللعب';

    updateClock();
  }

  // Language switch
  langToggle.addEventListener('click', () => {
    isEn = !isEn;
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';

    textEls.forEach((el) => {
      el.textContent = isEn ? el.dataset.en : el.dataset.ar;
    });
    htmlEls.forEach((el) => {
      el.innerHTML = isEn ? el.dataset.enHtml : el.dataset.arHtml;
    });
    placeholderEls.forEach((el) => {
      el.setAttribute('placeholder', isEn ? el.dataset.enPlaceholder : el.dataset.arPlaceholder);
    });

    updateDynamicLabels();
  });

  // Sticky header backdrop
  const siteHeader = $('siteHeader');
  const onScroll = () => siteHeader.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Live 12-hour clock (site chip + phone status bar & lock screen)
  function updateClock() {
    const now = new Date();
    const rawHours = now.getHours();
    const isPM = rawHours >= 12;
    const h12 = rawHours % 12 || 12;
    const hh = String(h12).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const period = isEn ? (isPM ? 'PM' : 'AM') : (isPM ? 'م' : 'ص');

    const siteClock = $('siteClock');
    if (siteClock) {
      siteClock.textContent = `${hh}:${mm}:${ss} ${period}`;
      siteClock.setAttribute('datetime', now.toISOString());
    }

    $('statusClock').textContent = `${h12}:${mm}`;
    const lockClock = $('lockClock');
    lockClock.textContent = `${hh}:${mm} `;
    const periodEl = document.createElement('small');
    periodEl.textContent = period;
    lockClock.appendChild(periodEl);

    try {
      $('lockDate').textContent = new Intl.DateTimeFormat(isEn ? 'en-US' : 'ar', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }).format(now);
    } catch {
      $('lockDate').textContent = '';
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Phone views (Lock / Home / Timer / Notes / Calc)
  const viewIds = ['viewLock', 'viewHome', 'viewTimer', 'viewNotes', 'viewCalc'];
  function setPhoneView(targetId) {
    viewIds.forEach((id) => {
      $(id).classList.toggle('active', id === targetId);
    });
    isLocked = targetId === 'viewLock';
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.go === targetId);
    });
    lockToggle.textContent = isLocked
      ? isEn ? 'Home screen' : 'الشاشة الرئيسية'
      : isEn ? 'Lock screen' : 'شاشة القفل';
  }

  document.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => setPhoneView(btn.dataset.go));
  });

  $('unlockBtn').addEventListener('click', () => setPhoneView('viewHome'));

  lockToggle.addEventListener('click', () => {
    setPhoneView(isLocked ? 'viewHome' : 'viewLock');
  });

  // Hide/show phone toggle (button + real Ctrl + Alt + H shortcut)
  function toggleHeroPhone(announce) {
    phoneHidden = !phoneHidden;
    phone.classList.toggle('gone', phoneHidden);
    stage.classList.toggle('is-hidden', phoneHidden);
    updateDynamicLabels();
    if (announce) {
      showToast(
        phoneHidden
          ? isEn ? 'Hidden & muted (Ctrl + Alt + H)' : 'تم الإخفاء والكتم (Ctrl + Alt + H)'
          : isEn ? 'Phone is back' : 'رجع التليفون'
      );
    }
  }

  matchBtn.addEventListener('click', () => toggleHeroPhone(false));

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.altKey && (e.code === 'KeyH' || e.key.toLowerCase() === 'h')) {
      e.preventDefault();
      toggleHeroPhone(true);
      miniHidden = phoneHidden;
      miniPhone.classList.toggle('is-hidden', miniHidden);
      updateDynamicLabels();
    }
  });

  // 3D Tilt effect on stage (mouse/fine pointers only so touch scrolling stays smooth)
  const canHoverTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!reducedMotion && canHoverTilt) {
    stage.addEventListener('pointermove', (e) => {
      if (phoneHidden || e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      phone.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 14}deg)`;
    });
    stage.addEventListener('pointerleave', () => {
      phone.style.transform = '';
    });
  }

  // Frame color swatches
  document.querySelectorAll('.swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
      sw.classList.add('active');
      phone.dataset.frame = sw.dataset.color;
    });
  });

  // App tile interaction inside phone
  document.querySelectorAll('.app-tile').forEach((tile) => {
    tile.addEventListener('click', () => {
      document.querySelectorAll('.app-tile').forEach((t) => t.classList.remove('selected'));
      tile.classList.add('selected');
      const app = tile.dataset.app;
      phoneToast.textContent = isEn
        ? `${app} opens as a web app`
        : `${app} يفتح كنسخة ويب داخل النافذة`;
    });
  });

  // Mini Timer inside phone
  let timerSec = 0;
  const timerDisplay = $('timerDisplay');
  const timerStartBtn = $('timerStart');

  function renderTimer() {
    const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
    const s = String(timerSec % 60).padStart(2, '0');
    timerDisplay.textContent = `${m}:${s}`;
  }

  timerStartBtn.addEventListener('click', () => {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
      timerStartBtn.textContent = isEn ? 'Start' : 'ابدأ';
    } else {
      timerHandle = setInterval(() => {
        timerSec += 1;
        renderTimer();
      }, 1000);
      timerStartBtn.textContent = isEn ? 'Pause' : 'إيقاف';
    }
  });

  $('timerReset').addEventListener('click', () => {
    clearInterval(timerHandle);
    timerHandle = null;
    timerSec = 0;
    renderTimer();
    timerStartBtn.textContent = isEn ? 'Start' : 'ابدأ';
  });

  // Mini Calculator inside phone
  let calcExpr = '0';
  const calcDisplay = $('calcDisplay');
  $('calcGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const k = btn.dataset.k;
    if (k === 'C') {
      calcExpr = '0';
    } else if (k === '=') {
      try {
        const sanitized = calcExpr.replace(/×/g, '*').replace(/÷/g, '/').replace(/[^0-9+\-*/.]/g, '');
        const result = Function(`"use strict"; return (${sanitized || 0})`)();
        calcExpr = Number.isFinite(result) ? String(Number(result.toFixed(6))) : 'Error';
      } catch {
        calcExpr = 'Error';
      }
    } else {
      calcExpr = calcExpr === '0' || calcExpr === 'Error' ? k : calcExpr + k;
    }
    calcDisplay.textContent = calcExpr.slice(-14);
  });

  // Live Desktop Preview Controls
  const opacityRange = $('opacityRange');
  const opacityVal = $('opacityVal');
  opacityRange.addEventListener('input', () => {
    const v = opacityRange.value;
    opacityVal.textContent = `${v}%`;
    miniPhone.style.opacity = String(v / 100);
  });

  document.querySelectorAll('[data-pos]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-pos]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      miniPhone.classList.toggle('pos-left', btn.dataset.pos === 'left');
    });
  });

  document.querySelectorAll('[data-size]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-size]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      miniPhone.classList.remove('size-sm', 'size-md', 'size-lg');
      miniPhone.classList.add(`size-${btn.dataset.size}`);
    });
  });

  miniHideBtn.addEventListener('click', () => {
    miniHidden = !miniHidden;
    miniPhone.classList.toggle('is-hidden', miniHidden);
    updateDynamicLabels();
  });

  // Helpful download toast without intercepting the real link
  const isMobileDevice = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);
  document.querySelectorAll('.dl-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (isMobileDevice) {
        showToast(
          isEn
            ? 'Downloading Windows installer (.exe) — open it on a PC'
            : 'جاري تحميل ملف Windows (.exe) — افتحه من الكمبيوتر'
        );
      } else {
        showToast(
          isEn
            ? 'Downloading GamePocket v2-Setup.exe…'
            : 'جاري بدء تحميل GamePocket v2-Setup.exe…'
        );
      }
    });
  });

  // Scroll reveal observer
  const revealEls = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // Golden dust canvas (DPR-aware)
  const canvas = $('dust');
  const ctx = canvas.getContext('2d');
  const particles = Array.from({ length: 64 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.7 + 0.45,
    s: Math.random() * 0.00035 + 0.00012,
    a: Math.random() * 0.45 + 0.25,
    drift: (Math.random() - 0.5) * 0.0001,
  }));

  let lastW = 0;
  let lastH = 0;
  function resizeCanvas() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawDust() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (const p of particles) {
      if (!reducedMotion) {
        p.y = (p.y - p.s + 1) % 1;
        p.x = (p.x + p.drift + 1) % 1;
      }
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(222, 184, 68, ${p.a})`;
      ctx.fill();
    }

    if (!reducedMotion) {
      requestAnimationFrame(drawDust);
    }
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  drawDust();
})();
