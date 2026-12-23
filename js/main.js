(() => {
  const params = new URLSearchParams(window.location.search);
  const guestParam = params.get('to') || params.get('tamu');
  const guestNameEl = document.getElementById('guest-name');
  if (guestParam && guestNameEl) {
    guestNameEl.textContent = guestParam;
  }

  // Cover Gate
  const coverGate = document.getElementById('cover-gate');
  const openBtn = document.getElementById('open-invitation-btn');
  const musicBtn = document.getElementById('music-btn');
  let audioCtx = null;
  let isPlaying = false;
  let chimeTimer = null;

  function playGentleNote() {
    if (!audioCtx) return;
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, audioCtx.currentTime + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.8);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1.85);
  }

  function toggleMusic(forcePlay) {
    const next = typeof forcePlay === 'boolean' ? forcePlay : !isPlaying;
    if (next) {
      if (!audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioCtx = new AudioCtx();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      playGentleNote();
      clearInterval(chimeTimer);
      chimeTimer = setInterval(playGentleNote, 2400);
      isPlaying = true;
      musicBtn.classList.add('is-playing');
    } else {
      clearInterval(chimeTimer);
      isPlaying = false;
      musicBtn.classList.remove('is-playing');
    }
  }

  openBtn?.addEventListener('click', () => {
    coverGate.classList.add('is-open');
    document.body.classList.remove('locked');
    toggleMusic(true);
  });

  musicBtn?.addEventListener('click', () => toggleMusic());

  // Countdown
  const timerEl = document.getElementById('countdown-timer');
  const targetTime = new Date(timerEl?.dataset.target || '2027-05-24T08:00:00+07:00').getTime();
  function updateCountdown() {
    const diff = Math.max(0, targetTime - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
    document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ICS Calendar download
  const calBtn = document.getElementById('add-calendar-btn');
  if (calBtn) {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'DTSTART:20270524T010000Z',
      'DTEND:20270524T070000Z',
      'SUMMARY:Pernikahan Nadia & Pratama',
      'LOCATION:Pendopo Agung Suryakencana, Bogor',
      'DESCRIPTION:Akad Nikah & Resepsi Pernikahan Nadia & Pratama',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    calBtn.href = 'data:text/calendar;charset=utf8,' + encodeURIComponent(ics);
  }

  // Toast helper
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  // Copy bank number
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(val);
        showToast('Nomor rekening disalin: ' + val);
      } catch {
        showToast('Nomor: ' + val);
      }
    });
  });

  // RSVP & Wishes (localStorage)
  const STORAGE_KEY = 'vh_wishes_v1';
  const defaultWishes = [
    { name: 'Raka & Sinta', status: 'Hadir', message: 'Selamat menempuh hidup baru Nadia & Pratama! Semoga sakinah mawaddah warahmah.' },
    { name: 'Ibu Kartika', status: 'InsyaAllah Hadir', message: 'Barakallahu lakuma wa baraka alaikuma, semoga dilancarkan hingga hari H.' }
  ];
  const wishesList = document.getElementById('wishes-list');
  const rsvpForm = document.getElementById('rsvp-form');

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultWishes;
    } catch {
      return defaultWishes;
    }
  }

  function renderWishes() {
    const items = loadWishes();
    wishesList.innerHTML = items.map((w) => `
      <article class="wish-item">
        <div class="wish-item__head">
          <strong>${escapeHtml(w.name)}</strong>
          <span class="wish-badge">${escapeHtml(w.status)}</span>
        </div>
        <p>${escapeHtml(w.message)}</p>
      </article>
    `).join('');
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  rsvpForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('rsvp-name').value.trim();
    const status = document.getElementById('rsvp-status').value;
    const message = document.getElementById('rsvp-message').value.trim();
    if (!name || !message) return;
    const items = loadWishes();
    items.unshift({ name, status, message });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    renderWishes();
    rsvpForm.reset();
    showToast('Terima kasih atas ucapan & konfirmasi Anda!');
  });
  renderWishes();

  // Gallery Lightbox
  const lightbox = document.getElementById('lightbox');
  const lightboxContent = document.getElementById('lightbox-content');
  const lightboxCaption = document.getElementById('lightbox-caption');
  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      lightboxContent.innerHTML = item.innerHTML;
      lightboxCaption.textContent = item.dataset.caption || '';
      lightbox.hidden = false;
    });
  });
  document.getElementById('lightbox-close')?.addEventListener('click', () => { lightbox.hidden = true; });
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.hidden = true; });

  // Scroll Reveal
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
})();
