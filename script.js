(function () {
  // === KONFIGURASI GOOGLE SHEETS ===
  const GOOGLE_SCRIPT_URL = '';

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

  // 6. Galeri & Lightbox
  const photos = [
    { src: 'assets/prewed-1.jpg', title: 'Prewed 1' },
    { src: 'assets/prewed-2.jpg', title: 'Prewed 2' },
    { src: 'assets/prewed-3.jpg', title: 'Prewed 3' },
    { src: 'assets/prewed-4.jpg', title: 'Prewed 4' }
  ];
  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lbBody = document.getElementById('lightbox-body');
  const lbCaption = document.getElementById('lb-caption');
  let currentIdx = 0;

  photos.forEach((p, idx) => {
    const item = document.createElement('div');
    item.className = 'gallery-item';
    item.innerHTML = `<img src="${p.src}" alt="${p.title}" />`;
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast('Copy Successfully!'));
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Copy Successfully!');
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
})();
