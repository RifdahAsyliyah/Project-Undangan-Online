(function () {
  // === KONFIGURASI GOOGLE SHEETS ===
  const GOOGLE_SCRIPT_URL = '';

  // 1. Scroll Reveal Animation
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }

  // 2. Baca parameter ?to=Nama+Tamu dari URL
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  // 3. Musik Latar (Pakai assets/musik.mp3 jika ada, fallback ke instrumen Web Audio)
  let audioCtx = null;
  let musicInterval = null;
  let isPlaying = false;
  let useFileAudio = false;
  const bgAudio = document.getElementById('bg-audio');
  const musicBtn = document.getElementById('music-toggle');
  const musicTrackName = document.getElementById('music-track-name');

  bgAudio.addEventListener('canplaythrough', () => {
    useFileAudio = true;
    if (musicTrackName.textContent === 'Instrumen Romantis') {
      musicTrackName.textContent = 'Lagu Undangan';
    }
  });

  const progression = [
    { bass: 130.81, chord: [261.63, 329.63, 392.00], melody: 659.25 },
    { bass: 98.00,  chord: [196.00, 246.94, 293.66], melody: 587.33 },
    { bass: 110.00, chord: [220.00, 261.63, 329.63], melody: 523.25 },
    { bass: 82.41,  chord: [164.81, 196.00, 246.94], melody: 493.88 },
    { bass: 87.31,  chord: [174.61, 220.00, 261.63], melody: 440.00 },
    { bass: 65.41,  chord: [130.81, 196.00, 261.63], melody: 392.00 },
    { bass: 87.31,  chord: [174.61, 220.00, 261.63], melody: 440.00 },
    { bass: 98.00,  chord: [196.00, 246.94, 293.66], melody: 493.88 }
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

  function playBar(bar) {
    playTone(bar.bass, 0.045, 2.2, 'triangle', 0);
    bar.chord.forEach((n, idx) => playTone(n, 0.022, 1.8, 'sine', idx * 0.16));
    playTone(bar.melody, 0.04, 1.5, 'sine', 0.35);
  }

  function startSynth() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioCtx) audioCtx = new AudioContext();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      let step = 0;
      playBar(progression[0]);
      musicInterval = setInterval(() => {
        step = (step + 1) % progression.length;
        playBar(progression[step]);
      }, 1900);
      isPlaying = true;
      musicBtn.classList.add('playing');
    } catch (e) {}
  }

  function startMusic() {
    if (isPlaying) return;
    if (useFileAudio) {
      bgAudio.play().then(() => {
        isPlaying = true;
        musicBtn.classList.add('playing');
      }).catch(() => startSynth());
    } else {
      startSynth();
    }
  }

  function stopMusic() {
    clearInterval(musicInterval);
    musicInterval = null;
    if (!bgAudio.paused) bgAudio.pause();
    isPlaying = false;
    musicBtn.classList.remove('playing');
  }

  document.getElementById('music-upload').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    stopMusic();
    useFileAudio = true;
    bgAudio.src = URL.createObjectURL(file);
    musicTrackName.textContent = file.name;
    startMusic();
    showToast(`Memutar: ${file.name}`);
  });

  musicBtn.addEventListener('click', () => {
    if (isPlaying) { stopMusic(); showToast('Musik dijeda'); }
    else { startMusic(); showToast('Musik diputar'); }
  });

  // 4. Cover
  const cover = document.getElementById('cover');
  document.getElementById('btn-open-invite').addEventListener('click', () => {
    cover.classList.add('opened');
    document.body.classList.remove('locked');
    startMusic();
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

  // 6. Galeri Slider
  let photos = [
    { id: 1, title: 'Foto Prewed 1 — Momen Lamaran', desc: 'Simpan di assets/prewed-1.jpg', src: null },
    { id: 2, title: 'Foto Prewed 2 — Outdoor Session', desc: 'Simpan di assets/prewed-2.jpg', src: null },
    { id: 3, title: 'Foto Prewed 3 — Busana Adat', desc: 'Simpan di assets/prewed-3.jpg', src: null },
    { id: 4, title: 'Foto Prewed 4 — Menuju Halal', desc: 'Simpan di assets/prewed-4.jpg', src: null }
  ];
  let currentSlide = 0;
  let currentLightboxIdx = 0;
  let autoSlideEnabled = true;
  let autoSlideTimer = null;

  const sliderTrack = document.getElementById('slider-track');
  const sliderDots = document.getElementById('slider-dots');
  const thumbStrip = document.getElementById('thumb-strip');
  const btnAutoplay = document.getElementById('btn-autoplay');
  const lightbox = document.getElementById('lightbox');
  const lbBody = document.getElementById('lightbox-body');
  const lbCaption = document.getElementById('lb-caption');

  function goToSlide(idx) {
    currentSlide = (idx + photos.length) % photos.length;
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    Array.from(sliderDots.children).forEach((d, i) => d.classList.toggle('active', i === currentSlide));
    Array.from(thumbStrip.children).forEach((t, i) => t.classList.toggle('active', i === currentSlide));
  }

  function resetAutoSlide() {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
    if (autoSlideEnabled) {
      autoSlideTimer = setInterval(() => goToSlide(currentSlide + 1), 4000);
    }
  }

  function renderGallery() {
    sliderTrack.innerHTML = '';
    sliderDots.innerHTML = '';
    thumbStrip.innerHTML = '';
    thumbStrip.style.gridTemplateColumns = `repeat(${Math.min(photos.length, 6)}, 1fr)`;

    photos.forEach((item, index) => {
      const slide = document.createElement('div');
      slide.className = 'slide-item';
      if (item.src) {
        slide.innerHTML = `
          <img src="${item.src}" alt="${item.title}" />
          <div class="slide-caption">
            <span>${item.title}</span>
            <span style="font-size:0.75rem; opacity:0.85;">Klik perbesar (${index + 1}/${photos.length})</span>
          </div>
        `;
      } else {
        slide.innerHTML = `
          <div class="photo-placeholder">
            <strong>${item.title}</strong>
            <span>${item.desc}</span>
          </div>
          <div class="slide-caption">
            <span>Slide ${index + 1} dari ${photos.length}</span>
            <span style="font-size:0.75rem; opacity:0.85;">Klik perbesar</span>
          </div>
        `;
      }
      slide.addEventListener('click', () => openLightbox(index));
      sliderTrack.appendChild(slide);

      const dot = document.createElement('button');
      dot.className = 'slider-dot' + (index === currentSlide ? ' active' : '');
      dot.type = 'button';
      dot.addEventListener('click', () => { goToSlide(index); resetAutoSlide(); });
      sliderDots.appendChild(dot);

      const thumb = document.createElement('button');
      thumb.className = 'thumb-btn' + (index === currentSlide ? ' active' : '');
      thumb.type = 'button';
      thumb.innerHTML = item.src ? `<img src="${item.src}" alt="Thumb ${index + 1}" />` : `Foto ${index + 1}`;
      thumb.addEventListener('click', () => { goToSlide(index); resetAutoSlide(); });
      thumbStrip.appendChild(thumb);
    });

    goToSlide(0);
    resetAutoSlide();
  }

  document.getElementById('slide-prev').addEventListener('click', () => { goToSlide(currentSlide - 1); resetAutoSlide(); });
  document.getElementById('slide-next').addEventListener('click', () => { goToSlide(currentSlide + 1); resetAutoSlide(); });
  btnAutoplay.addEventListener('click', () => {
    autoSlideEnabled = !autoSlideEnabled;
    btnAutoplay.textContent = autoSlideEnabled ? 'Jeda Auto-Slide' : 'Putar Auto-Slide';
    resetAutoSlide();
  });

  let touchStartX = 0;
  const viewport = document.getElementById('slider-viewport');
  viewport.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  viewport.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 40) {
      goToSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
      resetAutoSlide();
    }
  }, { passive: true });

  function openLightbox(index) {
    currentLightboxIdx = index;
    const item = photos[index];
    lbBody.innerHTML = item.src
      ? `<img src="${item.src}" alt="${item.title}" />`
      : `<div class="photo-placeholder"><strong>${item.title}</strong><span>${item.desc}</span></div>`;
    lbCaption.textContent = `${item.title} (${index + 1}/${photos.length})`;
    lightbox.classList.add('active');
  }

  document.getElementById('lb-prev').addEventListener('click', () => openLightbox((currentLightboxIdx - 1 + photos.length) % photos.length));
  document.getElementById('lb-next').addEventListener('click', () => openLightbox((currentLightboxIdx + 1) % photos.length));
  document.getElementById('lb-close').addEventListener('click', () => lightbox.classList.remove('active'));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });

  document.getElementById('prewed-upload').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    photos = files.map((file, idx) => ({
      id: idx + 1,
      title: `Foto Prewed ${idx + 1}`,
      desc: file.name,
      src: URL.createObjectURL(file)
    }));
    renderGallery();
    showToast(`${files.length} foto prewed dimuat ke slider`);
  });

  renderGallery();

  // 7. Ucapan & RSVP
  const STORAGE_KEY = 'icha_yuda_wishes_v1';
  let wishes = [
    { name: 'Keluarga Besar', status: 'Hadir', msg: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.' }
  ];

  const wishesList = document.getElementById('wishes-list');
  function renderWishes() {
    wishesList.innerHTML = '';
    wishes.forEach((w) => {
      const div = document.createElement('div');
      div.className = 'wish-item';
      const header = document.createElement('div');
      header.className = 'wish-header';
      const nameSpan = document.createElement('span');
      nameSpan.className = 'wish-name';
      nameSpan.textContent = w.name;
      const badge = document.createElement('span');
      badge.className = 'wish-badge';
      badge.textContent = w.status;
      header.appendChild(nameSpan);
      header.appendChild(badge);
      const msgP = document.createElement('p');
      msgP.style.fontSize = '0.86rem';
      msgP.textContent = w.msg;
      div.appendChild(header);
      div.appendChild(msgP);
      wishesList.appendChild(div);
    });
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
    const submitBtn = document.getElementById('rsvp-submit');
    const name = document.getElementById('rsvp-name').value.trim();
    const status = document.getElementById('rsvp-status').value;
    const msg = document.getElementById('rsvp-msg').value.trim();
    if (!name || !msg) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';

    if (GOOGLE_SCRIPT_URL) {
      try {
        await fetch(GOOGLE_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ name, status, msg }) });
      } catch (err) {}
    }

    wishes.unshift({ name, status, msg });
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes)); } catch (err) {}
    renderWishes();
    document.getElementById('rsvp-msg').value = '';
    submitBtn.disabled = false;
    submitBtn.textContent = 'Kirim Ucapan';
    showToast('Terima kasih atas ucapan dan doanya!');
  });

  // 8. Salin Rekening & Link Tamu
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(successMsg); } catch (e) {}
    document.body.removeChild(ta);
  }

  document.getElementById('btn-copy-rek').addEventListener('click', () => {
    copyText(document.getElementById('rek-number').textContent.trim(), 'Nomor rekening disalin');
  });

  document.getElementById('btn-gen-link').addEventListener('click', () => {
    const val = document.getElementById('guest-gen-input').value.trim() || 'Tamu Undangan';
    const base = window.location.origin !== 'null' ? window.location.origin + window.location.pathname : 'https://undangan-icha-yuda.vercel.app/';
    const url = `${base}?to=${encodeURIComponent(val)}`;
    guestNameEl.textContent = val;
    copyText(url, `Link untuk "${val}" disalin!`);
  });

  // 9. Simpan Tanggal (.ics)
  document.getElementById('btn-save-cal').addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'DTSTART:20270103T003000Z',
      'DTEND:20270103T150000Z',
      'SUMMARY:Pernikahan Icha & Yuda',
      'LOCATION:Gedung Diponegoro',
      'DESCRIPTION:Akad & Resepsi Pernikahan Icha & Yuda',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'pernikahan-icha-yuda.ics';
    a.click();
    showToast('File kalender (.ics) diunduh');
  });
})();
