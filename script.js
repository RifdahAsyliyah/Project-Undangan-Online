(function () {
  // === KONFIGURASI GOOGLE SHEETS (TERHUBUNG LANGSUNG) ===
  const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby2Bjox-t4lbp7ZXuX0Otr8xpdlVJUXU_WEfUSV5p97l2c0pu3C7kPH9__WLaFsohSC/exec';

  // 1. Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 2. Baca ?to=Nama+Tamu
  const params = new URLSearchParams(window.location.search);
  const guestParam = params.get('to');
  const guestNameEl = document.getElementById('cover-guest-name');
  const rsvpNameInput = document.getElementById('rsvp-name');
  if (guestParam && guestParam.trim() !== '') {
    const cleanName = guestParam.trim();
    guestNameEl.textContent = cleanName;
    if (rsvpNameInput) rsvpNameInput.value = cleanName;
  }

  // Toast
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  // 3. Musik (Kompatibel iPhone/Safari & Android)
  let audioCtx = null;
  let musicInterval = null;
  let isPlaying = false;
  const bgAudio = document.getElementById('bg-audio');
  const musicBtn = document.getElementById('music-toggle');

  const progression = [
    { bass: 130.81, chord: [261.63, 329.63, 392.00], melody: 659.25 },
    { bass: 98.00,  chord: [196.00, 246.94, 293.66], melody: 587.33 },
    { bass: 110.00, chord: [220.00, 261.63, 329.63], melody: 523.25 },
    { bass: 82.41,  chord: [164.81, 196.00, 246.94], melody: 493.88 }
  ];

  function playTone(freq, vol, duration, type, delay) {
    if (!audioCtx) return;
    const start = audioCtx.currentTime + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function updateMusicUI(playing) {
    isPlaying = playing;
    musicBtn.classList.toggle('playing', playing);
  }

  function startSynth() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      let step = 0;
      const playBar = (bar) => {
        playTone(bar.bass, 0.04, 2.0, 'triangle', 0);
        bar.chord.forEach((n, i) => playTone(n, 0.02, 1.7, 'sine', i * 0.16));
        playTone(bar.melody, 0.035, 1.5, 'sine', 0.35);
      };
      playBar(progression[0]);
      musicInterval = setInterval(() => {
        step = (step + 1) % progression.length;
        playBar(progression[step]);
      }, 1900);
      updateMusicUI(true);
    } catch (e) {}
  }

  function startMusic() {
    if (isPlaying) return;
    const hasSrc = bgAudio.getAttribute('src') && bgAudio.getAttribute('src').trim() !== '';
    if (hasSrc) {
      updateMusicUI(true);
      bgAudio.play().catch(() => {
        updateMusicUI(false);
        startSynth();
      });
    } else {
      startSynth();
    }
  }

  function stopMusic() {
    clearInterval(musicInterval);
    musicInterval = null;
    if (!bgAudio.paused) bgAudio.pause();
    updateMusicUI(false);
  }

  musicBtn.addEventListener('click', () => {
    if (isPlaying) { stopMusic(); showToast('Musik dijeda'); }
    else { startMusic(); showToast('Musik diputar'); }
  });

  // 4. Tombol Buka Undangan -> Picu Animasi Zoom Jendela -> Bulan Terbit -> Reruntuhan -> Arch
  const cover = document.getElementById('cover');
  const openBtn = document.getElementById('btn-open-invite');
  const moonHero = document.getElementById('moon-hero');
  openBtn.addEventListener('click', () => {
    startMusic();
    cover.classList.add('opened');
    if (moonHero) moonHero.classList.add('play-intro');
    // Buka kunci scroll setelah animasi jendela + bulan selesai sedikit
    setTimeout(() => {
      document.body.classList.remove('locked');
    }, 1200);
  });

  // 5. Countdown dengan Tick Pop
  const targetDate = new Date('2027-01-03T07:30:00+07:00').getTime();
  function setDigit(id, val) {
    const el = document.getElementById(id);
    if (!el) return;
    const str = String(val).padStart(2, '0');
    if (el.textContent !== str) {
      el.textContent = str;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
      setTimeout(() => el.classList.remove('tick'), 260);
    }
  }

  function updateCountdown() {
    const diff = Math.max(0, targetDate - Date.now());
    setDigit('cd-days', Math.floor(diff / (1000 * 60 * 60 * 24)));
    setDigit('cd-hours', Math.floor((diff / (1000 * 60 * 60)) % 24));
    setDigit('cd-mins', Math.floor((diff / (1000 * 60)) % 60));
    setDigit('cd-secs', Math.floor((diff / 1000) % 60));
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Date Roll Animation on Akad (01) & Resepsi (03)
  const dateRolls = document.querySelectorAll('.date-roll');
  if ('IntersectionObserver' in window) {
    const drObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10) || 1;
          let cur = 0;
          el.textContent = '00';
          const iv = setInterval(() => {
            cur++;
            el.textContent = String(cur).padStart(2, '0');
            if (cur >= target) clearInterval(iv);
          }, 180);
          drObs.unobserve(el);
        }
      });
    }, { threshold: 0.4 });
    dateRolls.forEach((el) => drObs.observe(el));
  }

  // 6. Galeri Editorial Bebas Terpotong + Fullscreen Lightbox Slider
  const photos = [
    { src: 'assets/prewed-1.jpg', title: 'Momen 1', layout: '' },
    { src: 'assets/prewed-2.jpg', title: 'Momen 2', layout: '' },
    { src: 'assets/prewed-13.jpg', title: 'Momen 3', layout: 'wide' },
    { src: 'assets/prewed-3.jpg', title: 'Momen 4', layout: '' },
    { src: 'assets/prewed-4.jpg', title: 'Momen 5', layout: '' },
    { src: 'assets/prewed-9.jpg', title: 'Momen 6', layout: '' },
    { src: 'assets/prewed-8.jpg', title: 'Momen 7', layout: '' },
    { src: 'assets/prewed-10.jpg', title: 'Momen 8', layout: 'wide' },
    { src: 'assets/prewed-11.jpg', title: 'Momen 9', layout: '' },
    { src: 'assets/prewed-12.jpg', title: 'Momen 10', layout: '' },
    { src: 'assets/prewed-14.jpg', title: 'Momen 11', layout: '' },
    { src: 'assets/prewed-15.jpg', title: 'Momen 12', layout: '' },
    { src: 'assets/prewed-16.jpg', title: 'Momen 13', layout: '' },
    { src: 'assets/prewed-18.jpg', title: 'Momen 14', layout: '' },
    { src: 'assets/prewed-19.jpg', title: 'Momen 15', layout: 'wide' }
  ];

  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lbBody = document.getElementById('lightbox-body');
  const lbCaption = document.getElementById('lb-caption');
  let currentIdx = 0;

  photos.forEach((p, idx) => {
    const item = document.createElement('div');
    item.className = `gallery-item ${p.layout || ''}`.trim();
    item.innerHTML = `<img src="${p.src}" alt="${p.title}" loading="lazy" onerror="this.parentElement.style.display='none'" />`;
    item.addEventListener('click', () => openLightbox(idx));
    galleryGrid.appendChild(item);
  });

  function openLightbox(idx) {
    currentIdx = (idx + photos.length) % photos.length;
    lbBody.innerHTML = `<img src="${photos[currentIdx].src}" alt="${photos[currentIdx].title}" />`;
    lbCaption.textContent = `${currentIdx + 1} / ${photos.length}`;
    lightbox.classList.add('active');
  }

  document.getElementById('lb-prev').addEventListener('click', () => openLightbox(currentIdx - 1));
  document.getElementById('lb-next').addEventListener('click', () => openLightbox(currentIdx + 1));
  document.getElementById('lb-close').addEventListener('click', () => lightbox.classList.remove('active'));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'ArrowRight') openLightbox(currentIdx + 1);
    if (e.key === 'ArrowLeft') openLightbox(currentIdx - 1);
    if (e.key === 'Escape') lightbox.classList.remove('active');
  });

  // Staggered gallery reveal
  const gItems = document.querySelectorAll('.gallery-item');
  if ('IntersectionObserver' in window) {
    const gObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          gObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    gItems.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 2) * 80}ms`;
      gObs.observe(el);
    });
  } else {
    gItems.forEach((el) => el.classList.add('in-view'));
  }

  // 7. Copy Nomor Rekening BRI & BCA
  document.querySelectorAll('.btn-copy-dark').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = document.getElementById(btn.getAttribute('data-copy')).textContent.trim();
      const done = () => {
        showToast('Copy Successfully!');
        const orig = btn.textContent;
        btn.textContent = 'Copied ✓';
        btn.classList.add('copied');
        setTimeout(() => { btn.textContent = orig; btn.classList.remove('copied'); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      }
    });
  });

  // 8. RSVP & Counter (Google Sheets)
  const STORAGE_KEY = 'icha_yuda_wishes_arch_v1';
  let wishes = [
    { name: 'Keluarga Besar', status: 'Hadir', msg: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.' }
  ];
  const wishesList = document.getElementById('wishes-list');
  function renderWishes() {
    wishesList.innerHTML = '';
    let hadir = 0; let tidak = 0;
    wishes.forEach((w) => {
      if (w.status === 'Hadir') hadir++; else tidak++;
      const div = document.createElement('div');
      div.className = 'wish-item';
      div.innerHTML = `<div class="wish-header"><span class="wish-name"></span><span class="wish-badge"></span></div><p class="wish-msg"></p>`;
      div.querySelector('.wish-name').textContent = w.name;
      div.querySelector('.wish-badge').textContent = w.status;
      div.querySelector('.wish-msg').textContent = w.msg;
      wishesList.appendChild(div);
    });
    document.getElementById('comment-count').textContent = `${wishes.length} Ucapan`;
    document.getElementById('count-hadir').textContent = hadir;
    document.getElementById('count-tidak').textContent = tidak;
  }

  async function loadWishes() {
    if (GOOGLE_SCRIPT_URL) {
      try {
        const res = await fetch(GOOGLE_SCRIPT_URL);
        const data = await res.json();
        if (Array.isArray(data) && data.length) wishes = data.reverse();
      } catch (e) {}
    } else {
      try { const saved = localStorage.getItem(STORAGE_KEY); if (saved) wishes = JSON.parse(saved); } catch (e) {}
    }
    renderWishes();
  }
  loadWishes();

  document.getElementById('rsvp-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = document.getElementById('rsvp-submit');
    const name = document.getElementById('rsvp-name').value.trim();
    const status = document.getElementById('rsvp-status').value;
    const msg = document.getElementById('rsvp-msg').value.trim();
    if (!name || !msg) return;
    btn.disabled = true; btn.textContent = 'Mengirim...';
    if (GOOGLE_SCRIPT_URL) {
      try { await fetch(GOOGLE_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ name, status, msg }) }); } catch (err) {}
    }
    wishes.unshift({ name, status, msg });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes)); } catch (err) {}
    renderWishes();
    document.getElementById('rsvp-msg').value = '';
    btn.disabled = false; btn.textContent = 'Kirim';
    showToast('Terima kasih atas ucapan dan doanya!');
  });

  // 9. Animasi Ketik Per Huruf
  function prepareTypeReveal(el) {
    let charIndex = 0;
    const totalLen = (el.textContent || '').trim().length || 1;
    const stepMs = Math.min(20, Math.max(8, Math.floor(1300 / totalLen)));
    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(token));
          } else {
            const w = document.createElement('span');
            w.className = 'tw-word';
            for (const ch of token) {
              const c = document.createElement('span');
              c.className = 'tw-char';
              c.style.setProperty('--d', `${charIndex * stepMs + Math.round((Math.sin(charIndex * 1.9) + 1) * 65)}ms`);
              c.textContent = ch;
              w.appendChild(c);
              charIndex++;
            }
            frag.appendChild(w);
          }
        });
        return frag;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        Array.from(node.childNodes).forEach((ch) => clone.appendChild(processNode(ch)));
        return clone;
      }
      return node.cloneNode(true);
    }
    const children = Array.from(el.childNodes);
    el.innerHTML = '';
    children.forEach((ch) => el.appendChild(processNode(ch)));
  }

  const typeEls = document.querySelectorAll('.type-reveal');
  typeEls.forEach(prepareTypeReveal);
  if ('IntersectionObserver' in window) {
    const tObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-typed'); tObs.unobserve(entry.target); }
      });
    }, { threshold: 0.15 });
    typeEls.forEach((el) => tObs.observe(el));
  } else {
    typeEls.forEach((el) => el.classList.add('is-typed'));
  }

  // 10. Partikel Bintang
  const sparklesLayer = document.getElementById('sparkles-layer');
  if (sparklesLayer) {
    const glyphs = ['✦', '•', '✧'];
    for (let i = 0; i < 18; i++) {
      const sp = document.createElement('span');
      sp.className = 'sparkle-dot';
      sp.textContent = glyphs[i % glyphs.length];
      sp.style.left = `${(i * 5.7 + (i % 3) * 3.5) % 96}%`;
      sp.style.top = `${8 + ((i * 15) % 85)}%`;
      sp.style.fontSize = `${8 + (i % 4) * 3}px`;
      sp.style.setProperty('--dur', `${7 + (i % 5) * 1.5}s`);
      sp.style.setProperty('--delay', `${(i * 0.5) % 5}s`);
      sparklesLayer.appendChild(sp);
    }
  }

  // 11. Scroll Progress Bar Emas
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      progressBar.style.width = `${docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0}%`;
    }, { passive: true });
  }
})();
