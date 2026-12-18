(function () {
  // === KONFIGURASI GOOGLE SHEETS ===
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
    rsvpNameInput.value = cleanName;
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

  // 3. Musik (Kompatibel iPhone & Android + Sync dengan Player Bar)
  let audioCtx = null;
  let musicInterval = null;
  let isPlaying = false;
  const bgAudio = document.getElementById('bg-audio');
  const musicBtn = document.getElementById('music-toggle');
  const playerBtn = document.getElementById('player-play-btn');
  const playerIcon = document.getElementById('player-icon');
  const playerStatus = document.getElementById('player-status');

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
    if (playerIcon) playerIcon.innerHTML = playing ? '&#10074;&#10074;' : '&#9654;';
    if (playerStatus) playerStatus.textContent = playing ? 'Sedang diputar...' : 'Dijeda — klik untuk memutar';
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

  function toggleMusic() {
    if (isPlaying) { stopMusic(); showToast('Musik dijeda'); }
    else { startMusic(); showToast('Musik diputar'); }
  }

  musicBtn.addEventListener('click', toggleMusic);
  if (playerBtn) playerBtn.addEventListener('click', toggleMusic);

  // 4. Cover Buka Amplop Segel Lilin
  const cover = document.getElementById('cover');
  const envelopeTrigger = document.getElementById('envelope-trigger');
  function openEnvelope() {
    if (envelopeTrigger.classList.contains('opening')) return;
    envelopeTrigger.classList.add('opening');
    startMusic();
    setTimeout(() => {
      cover.classList.add('opened');
      document.body.classList.remove('locked');
    }, 550);
  }
  envelopeTrigger.addEventListener('click', openEnvelope);
  envelopeTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') openEnvelope();
  });

  // 5. Countdown
  const targetDate = new Date('2027-01-03T07:30:00+07:00').getTime();
  function updateCountdown() {
    const diff = Math.max(0, targetDate - Date.now());
    document.getElementById('cd-days').textContent = Math.floor(diff / (1000 * 60 * 60 * 24));
    document.getElementById('cd-hours').textContent = Math.floor((diff / (1000 * 60 * 60)) % 24);
    document.getElementById('cd-mins').textContent = Math.floor((diff / (1000 * 60)) % 60);
    document.getElementById('cd-secs').textContent = Math.floor((diff / 1000) % 60);
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 6. Galeri Editorial Bebas Terpotong (Portrait 2-kolom + Landscape Lebar Penuh)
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
    lbCaption.textContent = `${photos[currentIdx].title} (${currentIdx + 1}/${photos.length})`;
    lightbox.classList.add('active');
  }

  document.getElementById('lb-prev').addEventListener('click', () => openLightbox(currentIdx - 1));
  document.getElementById('lb-next').addEventListener('click', () => openLightbox(currentIdx + 1));
  document.getElementById('lb-close').addEventListener('click', () => lightbox.classList.remove('active'));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });

  // 7. Wedding Gift Toggle & Copy
  const giftPanels = document.getElementById('gift-panels');
  document.getElementById('btn-toggle-gift').addEventListener('click', () => {
    giftPanels.classList.toggle('open');
  });

  document.querySelectorAll('.btn-copy-mini').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-copy');
      const text = document.getElementById(targetId).textContent.trim();
      const markCopied = () => {
        showToast('Copy Successfully!');
        const orig = btn.textContent;
        btn.textContent = 'Copied ✓';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('copied');
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(markCopied);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        markCopied();
      }
    });
  });

  // 8. RSVP & Counter Hadir / Tidak Hadir
  const STORAGE_KEY = 'icha_yuda_wishes_arch_v1';
  let wishes = [
    { name: 'Keluarga Besar', status: 'Hadir', msg: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.' }
  ];

  const wishesList = document.getElementById('wishes-list');
  function renderWishes() {
    wishesList.innerHTML = '';
    let hadir = 0;
    let tidak = 0;
    wishes.forEach((w) => {
      if (w.status === 'Hadir') hadir++;
      else tidak++;
      const div = document.createElement('div');
      div.className = 'wish-item';
      div.innerHTML = `
        <div class="wish-header">
          <span class="wish-name"></span>
          <span class="wish-badge"></span>
        </div>
        <p style="font-size:0.84rem;"></p>
      `;
      div.querySelector('.wish-name').textContent = w.name;
      div.querySelector('.wish-badge').textContent = w.status;
      div.querySelector('p').textContent = w.msg;
      wishesList.appendChild(div);
    });
    document.getElementById('comment-count').textContent = `${wishes.length} Comments`;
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
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) wishes = JSON.parse(saved);
      } catch (e) {}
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
    btn.disabled = true;
    btn.textContent = 'Mengirim...';
    if (GOOGLE_SCRIPT_URL) {
      try { await fetch(GOOGLE_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ name, status, msg }) }); } catch (err) {}
    }
    wishes.unshift({ name, status, msg });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes)); } catch (err) {}
    renderWishes();
    document.getElementById('rsvp-msg').value = '';
    btn.disabled = false;
    btn.textContent = 'Kirim';
    showToast('Terima kasih atas ucapan dan doanya!');
  });

  // 9. Animasi Ketik / Shimmer Per Huruf (seperti referensi video)
  function prepareTypeReveal(el) {
    let charIndex = 0;
    const totalLen = (el.textContent || '').trim().length || 1;
    const stepMs = Math.min(22, Math.max(8, Math.floor(1350 / totalLen)));

    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.nodeValue;
        if (!text) return document.createTextNode('');
        const frag = document.createDocumentFragment();
        const tokens = text.split(/(\s+)/);
        tokens.forEach((token) => {
          if (!token) return;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(token));
          } else {
            const wordSpan = document.createElement('span');
            wordSpan.className = 'tw-word';
            for (const ch of token) {
              const chSpan = document.createElement('span');
              chSpan.className = 'tw-char';
              // Tambahkan sedikit variasi acak agar munculnya puitis
              const jitter = Math.round((Math.sin(charIndex * 1.9) + 1) * 75);
              chSpan.style.setProperty('--d', `${charIndex * stepMs + jitter}ms`);
              chSpan.textContent = ch;
              wordSpan.appendChild(chSpan);
              charIndex++;
            }
            frag.appendChild(wordSpan);
          }
        });
        return frag;
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        Array.from(node.childNodes).forEach((child) => {
          clone.appendChild(processNode(child));
        });
        return clone;
      }
      return node.cloneNode(true);
    }

    const children = Array.from(el.childNodes);
    el.innerHTML = '';
    children.forEach((child) => el.appendChild(processNode(child)));
  }

  const typeEls = document.querySelectorAll('.type-reveal');
  typeEls.forEach((el) => prepareTypeReveal(el));

  if ('IntersectionObserver' in window) {
    const typeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-typed');
          typeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    typeEls.forEach((el) => {
      if (el.closest('#cover')) {
        setTimeout(() => el.classList.add('is-typed'), 120);
      } else {
        typeObserver.observe(el);
      }
    });
  } else {
    typeEls.forEach((el) => el.classList.add('is-typed'));
  }

  // 10. Partikel Kilau Emas Halus (Floating Sparkles)
  const sparklesLayer = document.getElementById('sparkles-layer');
  if (sparklesLayer) {
    const glyphs = ['✦', '•', '✧'];
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement('span');
      sp.className = 'sparkle-dot';
      sp.textContent = glyphs[i % glyphs.length];
      sp.style.left = `${(i * 6.3 + (i % 3) * 4) % 96}%`;
      sp.style.top = `${10 + ((i * 17) % 82)}%`;
      sp.style.fontSize = `${9 + (i % 4) * 3}px`;
      sp.style.setProperty('--dur', `${7 + (i % 5) * 1.6}s`);
      sp.style.setProperty('--delay', `${(i * 0.55) % 5}s`);
      sparklesLayer.appendChild(sp);
    }
  }

})();
