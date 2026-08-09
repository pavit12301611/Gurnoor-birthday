/* =========================================================================
 * Gurnoor's Birthday — Surprise Vault (production build)
 *
 * Countdown logic:
 * - The vault counts down to Gurnoor's real birthday: 14 August 2026,
 *   midnight, in the visitor's local time zone.
 * - Once the birthday arrives (or the visitor has previously unlocked it),
 *   the celebration screen is shown and the unlocked state is saved in
 *   localStorage, so it STAYS OPEN FOREVER.
 *
 * Owner controls (kept off the UI on purpose — see README):
 * - Open the site with ?preview  to instantly reveal the birthday screen
 *   (preview does NOT permanently unlock your browser).
 * - Open the site with ?relock   to reset back to the countdown screen.
 * ========================================================================= */
(function () {
  'use strict';

  /* ===================== CONFIG ===================== */
  var NAME = 'GURNOOR';
  var UNLOCKED_KEY = 'gurnoor_birthday_unlocked_v4';

  // The big moment: 14 August 2026, 00:00 (visitor's local time).
  var BIRTHDAY = new Date(2026, 7, 14, 0, 0, 0);

  // When the surprise campaign went live — used for the progress bar.
  var COUNTDOWN_START = new Date(2026, 7, 8, 0, 0, 0);

  var REDUCED_MOTION = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===================== ELEMENTS ===================== */
  var $ = function (id) { return document.getElementById(id); };

  var elDays = $('days');
  var elHours = $('hours');
  var elMinutes = $('minutes');
  var elSeconds = $('seconds');
  var cdSection = $('countdown');
  var bdSection = $('birthday');
  var progressBar = $('progressBar');
  var progressText = $('progressText');
  var balloonScoreBadge = $('balloonScoreBadge');

  var pad = function (n) { return String(n).padStart(2, '0'); };

  /* ===================== TOAST ===================== */
  function showToast(message, ms) {
    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add('show'); });
    setTimeout(function () {
      toast.classList.remove('show');
      setTimeout(function () { toast.remove(); }, 400);
    }, ms || 6000);
  }

  /* ===================== OWNER CONTROLS (?preview / ?relock) ===================== */
  var params = new URLSearchParams(window.location.search);
  var previewMode = params.has('preview');

  if (params.has('relock')) {
    try { localStorage.removeItem(UNLOCKED_KEY); } catch (e) {}
    showToast('🔒 Vault relocked — reloading the countdown…');
    setTimeout(function () {
      window.location.replace(window.location.pathname);
    }, 900);
    return;
  }

  /* ===================== TIMER STATE ===================== */
  function isAlreadyUnlocked() {
    try { return localStorage.getItem(UNLOCKED_KEY) === 'true'; }
    catch (e) { return false; }
  }

  function persistUnlock() {
    try { localStorage.setItem(UNLOCKED_KEY, 'true'); } catch (e) {}
  }

  /* ===================== STARS BACKGROUND ===================== */
  (function makeStars() {
    var wrap = $('stars');
    if (!wrap) return;
    var count = window.innerWidth < 640 ? 55 : 90;
    for (var i = 0; i < count; i++) {
      var s = document.createElement('div');
      s.className = 'star';
      s.style.left = Math.random() * 100 + 'vw';
      s.style.top = Math.random() * 100 + 'vh';
      s.style.setProperty('--dur', (2 + Math.random() * 4) + 's');
      s.style.setProperty('--dur2', (8 + Math.random() * 14) + 's');
      s.style.width = s.style.height = (1 + Math.random() * 3) + 'px';
      wrap.appendChild(s);
    }
  })();

  /* ===================== CLICK SPARKLES ===================== */
  window.addEventListener('click', function (e) {
    if (e.target.closest('button, .polaroid, .gift-card, .modal-overlay, a')) return;
    createClickSparkles(e.clientX, e.clientY);
  });

  function createClickSparkles(x, y) {
    if (REDUCED_MOTION) return;
    var emojis = ['✨', '💖', '🌟', '🎉', '💜', '⚡'];
    for (var i = 0; i < 6; i++) {
      var sp = document.createElement('div');
      sp.className = 'click-spark';
      sp.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      sp.style.left = x + 'px';
      sp.style.top = y + 'px';
      var angle = (Math.PI * 2 / 6) * i + (Math.random() * 0.4 - 0.2);
      var dist = 40 + Math.random() * 40;
      sp.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      sp.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      document.body.appendChild(sp);
      setTimeout(function (el) { return function () { el.remove(); }; }(sp), 800);
    }
  }

  /* ===================== SECRET KEYWORD "ctrl+g" ===================== */
  var keyBuffer = '';
  window.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
      e.preventDefault();
      reveal(false, false);
      showToast('✨ Secret keyword "ctrl+g" activated! Vault preview unlocked! 🎉', 6000);
      return;
    }

    if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      keyBuffer += e.key.toLowerCase();
      if (keyBuffer.length > 20) keyBuffer = keyBuffer.slice(-20);
      if (keyBuffer.indexOf('ctrl+g') !== -1 || keyBuffer.indexOf('ctrlg') !== -1) {
        keyBuffer = '';
        reveal(false, false);
        showToast('✨ Secret keyword "ctrl+g" typed! Vault preview unlocked! 🎉', 6000);
      }
    }
  });

  /* ===================== COUNTDOWN ENGINE ===================== */
  var revealed = false;
  var timerFrame = null;

  function tick() {
    if (revealed) return;

    var now = Date.now();
    var diff = BIRTHDAY.getTime() - now;

    if (diff <= 0) {
      reveal(false, true);
      return;
    }

    var d = Math.floor(diff / 86400000);
    var h = Math.floor((diff % 86400000) / 3600000);
    var m = Math.floor((diff % 3600000) / 60000);
    var s = Math.floor((diff % 60000) / 1000);

    elDays.textContent = pad(d);
    elHours.textContent = pad(h);
    elMinutes.textContent = pad(m);
    elSeconds.textContent = pad(s);

    // Progress of the wait (site launch -> birthday).
    var total = BIRTHDAY.getTime() - COUNTDOWN_START.getTime();
    var elapsed = now - COUNTDOWN_START.getTime();
    var pct = Math.min(100, Math.max(0, Math.floor((elapsed / total) * 100)));
    if (isNaN(pct)) pct = 0;
    progressBar.style.width = pct + '%';
    progressText.textContent = pct + '% closer to the big day 🎂';

    timerFrame = setTimeout(tick, 250);
  }

  function reveal(silent, persist) {
    if (revealed) return;
    revealed = true;
    if (timerFrame) clearTimeout(timerFrame);

    // Persist unlocked state so future visits go straight to the party
    // (skipped for ?preview mode so the owner's browser stays "locked").
    if (persist) persistUnlock();

    cdSection.style.display = 'none';
    bdSection.classList.add('show');
    document.title = '🎉 Happy Birthday ' + NAME.charAt(0) + NAME.slice(1).toLowerCase() + '! 🎂';
    startBalloons();

    if (!silent) {
      launchConfetti(280);
      playCheerSound();
    }
  }

  // Initial state on load.
  if (previewMode) {
    reveal(true, false);
    showToast('👀 Preview mode — unlocked for your eyes only! Share the normal link with Gurnoor 😉', 8000);
  } else if (isAlreadyUnlocked() || Date.now() >= BIRTHDAY.getTime()) {
    reveal(true, true);
  } else {
    tick();
    startWaitingBalloons();
  }

  /* ===================== WAITING-ZONE POP-ABLE BALLOONS ===================== */
  var poppedCount = 0;

  function startWaitingBalloons() {
    if (REDUCED_MOTION) return;
    var emojis = ['🎈', '💖', '🌟', '🎊', '🎉', '💜'];
    setInterval(function () {
      if (revealed || document.hidden) return;
      var b = document.createElement('div');
      b.className = 'pop-balloon';
      b.setAttribute('role', 'button');
      b.setAttribute('aria-label', 'Pop this balloon');
      b.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      b.style.left = (5 + Math.random() * 85) + 'vw';
      b.style.animationDuration = (7 + Math.random() * 5) + 's';

      b.addEventListener('click', function (e) {
        e.stopPropagation();
        playPopSound();
        createClickSparkles(e.clientX, e.clientY);
        b.remove();
        poppedCount++;
        balloonScoreBadge.textContent = '🎈 Balloons Popped: ' + poppedCount;
        balloonScoreBadge.style.transform = 'scale(1.15)';
        setTimeout(function () { balloonScoreBadge.style.transform = 'scale(1)'; }, 200);
      });

      document.body.appendChild(b);
      setTimeout(function () { b.remove(); }, 12000);
    }, 1800);
  }

  /* ===================== SISTER FACT MACHINE ===================== */
  var SISTER_FACTS = [
    '👑 <b>Fact #1:</b> Gurnoor was officially voted "Best Sister in the Galaxy" by unanimous family decision!',
    '⚡ <b>Fact #2:</b> 10% sweet, 90% unstoppable awesomeness. Handles every challenge like a true queen!',
    '☀️ <b>Fact #3:</b> Her smile has been scientifically proven to brighten rooms 100% faster than electricity.',
    '🏆 <b>Fact #4:</b> Holds the world record for being the most supportive, fun, and chaotic sister ever.',
    '💖 <b>Fact #5:</b> Warning — extreme levels of coolness and good vibes detected whenever she is around!'
  ];

  $('complimentBtn').addEventListener('click', function () {
    playPopSound();
    var fact = SISTER_FACTS[Math.floor(Math.random() * SISTER_FACTS.length)];
    openModal('✨ Verified Gurnoor Fact ✨', fact);
  });

  /* ===================== INTERACTIVE CAKE & CANDLES ===================== */
  var candlesBlown = false;
  var blowBtn = $('blowCandlesBtn');
  var relightBtn = $('relightCandlesBtn');
  var cakeInstruction = $('cakeInstruction');
  var wishGrantedMsg = $('wishGrantedMsg');
  var candles = [$('candle1'), $('candle2'), $('candle3')];

  function blowOutCandles() {
    if (candlesBlown) return;
    candlesBlown = true;
    playBlowSound();

    candles.forEach(function (c, idx) {
      setTimeout(function () {
        var flame = c.querySelector('.candle-flame');
        if (flame) flame.classList.add('blown');
        c.classList.add('is-blown');
      }, idx * 180);
    });

    setTimeout(function () {
      launchConfetti(260);
      playCheerSound();
      cakeInstruction.innerHTML = '✨ <b>WOOHOO!</b> All candles blown out! Make a wish! ✨';
      wishGrantedMsg.classList.add('show');
      blowBtn.style.display = 'none';
      relightBtn.style.display = 'inline-flex';
    }, 600);
  }

  function relightCandles() {
    candlesBlown = false;
    playPopSound();
    candles.forEach(function (c) {
      var flame = c.querySelector('.candle-flame');
      if (flame) flame.classList.remove('blown');
      c.classList.remove('is-blown');
    });
    wishGrantedMsg.classList.remove('show');
    cakeInstruction.innerHTML = '🕯️ The candles are burning bright! Click the button below to blow them out:';
    blowBtn.style.display = 'inline-flex';
    relightBtn.style.display = 'none';
  }

  blowBtn.addEventListener('click', blowOutCandles);
  relightBtn.addEventListener('click', relightCandles);
  $('cakeStage').addEventListener('click', function () {
    if (!candlesBlown) blowOutCandles();
    else relightCandles();
  });

  /* ===================== GIFT BOXES ===================== */
  document.querySelectorAll('.gift-card').forEach(function (card) {
    var open = function () {
      if (!card.classList.contains('opened')) {
        card.classList.add('opened');
        playPopSound();
        launchConfetti(40);
      }
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });

  /* ===================== POLAROID GALLERY ===================== */
  document.querySelectorAll('.polaroid').forEach(function (pol) {
    var img = pol.querySelector('.polaroid-img-wrap img');
    if (img) {
      img.addEventListener('error', function () {
        var caption = pol.getAttribute('data-caption') || '';
        var icon = caption.match(/(\p{Emoji_Presentation}|\p{Extended_Pictographic})/u);
        icon = icon ? icon[0] : '📷';
        var title = caption.replace(/#\d+\s*/, '').replace(/(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu, '').trim();
        var file = pol.getAttribute('data-img') || 'photo.jpg';
        pol.querySelector('.polaroid-img-wrap').innerHTML =
          '<div class="polaroid-placeholder">' +
            '<div class="ph-icon">' + icon + '</div>' +
            '<div class="ph-title">' + title + '</div>' +
            '<div class="ph-sub">' + file + '</div>' +
          '</div>';
      });
    }

    var openZoom = function () {
      openPhotoModal(pol.getAttribute('data-img'), pol.getAttribute('data-caption'));
    };
    pol.addEventListener('click', openZoom);
    pol.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openZoom(); }
    });
  });

  /* ===================== AMBIENT CELEBRATION BALLOONS ===================== */
  var BALLOON_EMOJIS = ['🎈', '🎉', '💖', '🎊', '🌟', '💜', '👑'];

  function startBalloons() {
    if (REDUCED_MOTION) return;
    setInterval(function () {
      if (!revealed || document.hidden) return;
      var b = document.createElement('div');
      b.className = 'balloon';
      b.textContent = BALLOON_EMOJIS[Math.floor(Math.random() * BALLOON_EMOJIS.length)];
      b.style.left = Math.random() * 92 + 'vw';
      b.style.animationDuration = (7 + Math.random() * 6) + 's';
      b.style.fontSize = (2.2 + Math.random() * 1.8) + 'rem';
      document.body.appendChild(b);
      setTimeout(function () { b.remove(); }, 13000);
    }, 900);
  }

  $('balloonStormBtn').addEventListener('click', function () {
    playPopSound();
    if (REDUCED_MOTION) return;
    for (var i = 0; i < 25; i++) {
      (function (i) {
        setTimeout(function () {
          var b = document.createElement('div');
          b.className = 'balloon';
          b.textContent = BALLOON_EMOJIS[Math.floor(Math.random() * BALLOON_EMOJIS.length)];
          b.style.left = Math.random() * 95 + 'vw';
          b.style.animationDuration = (4 + Math.random() * 4) + 's';
          document.body.appendChild(b);
          setTimeout(function () { b.remove(); }, 9000);
        }, i * 120);
      })(i);
    }
  });

  /* ===================== CONFETTI ENGINE ===================== */
  var canvas = $('confetti');
  var ctx = canvas.getContext('2d');
  var parts = [];
  var animating = false;

  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  function launchConfetti(count) {
    if (REDUCED_MOTION) return;
    var colors = ['#ff4785', '#7b2cbf', '#4cc9f0', '#ffd166', '#ff9cd2', '#06d6a0'];
    for (var i = 0; i < count; i++) {
      parts.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height,
        w: 7 + Math.random() * 8,
        h: 12 + Math.random() * 12,
        c: colors[Math.floor(Math.random() * colors.length)],
        vx: -3 + Math.random() * 6,
        vy: 2.5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vr: -0.25 + Math.random() * 0.5
      });
    }
    if (!animating) { animating = true; animateConfetti(); }
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    parts = parts.filter(function (p) { return p.y < canvas.height + 40; });
    if (parts.length) {
      requestAnimationFrame(animateConfetti);
    } else {
      animating = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  $('confettiBtn').addEventListener('click', function () {
    playPopSound();
    launchConfetti(220);
  });

  /* ===================== MODAL SYSTEM ===================== */
  var generalModal = $('generalModal');
  var modalTitle = $('modalTitle');
  var modalBody = $('modalBody');
  var modalCloseBtn = $('modalCloseBtn');
  var lastFocused = null;

  function openModal(title, contentHtml) {
    lastFocused = document.activeElement;
    modalTitle.innerHTML = title;
    modalBody.innerHTML = contentHtml;
    generalModal.classList.add('active');
    modalCloseBtn.focus();
  }

  function openPhotoModal(imgSrc, caption) {
    playPopSound();
    var content =
      '<img src="' + imgSrc + '" class="modal-img" alt="' + caption + '" ' +
      'onerror="this.style.display=\'none\';">' +
      '<div style="font-family:\'Fredoka\',sans-serif;font-size:1.3rem;color:#ffd166;">' + caption + '</div>' +
      '<div style="font-size:0.85rem;opacity:0.8;margin-top:8px;">' +
        'To replace this photo, save your image as <b>' + imgSrc + '</b> in the website folder!' +
      '</div>';
    openModal('📸 Sister Gallery', content);
  }

  function closeModal() {
    generalModal.classList.remove('active');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  modalCloseBtn.addEventListener('click', closeModal);
  $('modalOkBtn').addEventListener('click', closeModal);
  generalModal.addEventListener('click', function (e) {
    if (e.target === generalModal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && generalModal.classList.contains('active')) closeModal();
  });

  /* ===================== WEB AUDIO SOUNDBOARD ===================== */
  var audioCtx = null;

  function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  function playPopSound() {
    try {
      initAudio();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(450, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.25, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.09);
    } catch (e) {}
  }

  function playBlowSound() {
    try {
      initAudio();
      var bufferSize = audioCtx.sampleRate * 0.5;
      var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.15));
      }
      var noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      var filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.4);

      var gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.45);

      noise.connect(filter).connect(gain).connect(audioCtx.destination);
      noise.start();
    } catch (e) {}
  }

  function playCheerSound() {
    try {
      initAudio();
      var notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach(function (freq, idx) {
        setTimeout(function () {
          var osc = audioCtx.createOscillator();
          var gain = audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
          gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
          osc.connect(gain).connect(audioCtx.destination);
          osc.start();
          osc.stop(audioCtx.currentTime + 0.85);
        }, idx * 75);
      });
    } catch (e) {}
  }

  function playPartyHorn() {
    try {
      initAudio();
      var now = audioCtx.currentTime;
      [330, 335, 495].forEach(function (freq) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.linearRampToValueAtTime(freq - 15, now + 0.4);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
      });
    } catch (e) {}
  }

  $('hornBtn').addEventListener('click', function () {
    playPartyHorn();
    launchConfetti(80);
    if (!REDUCED_MOTION) {
      document.body.classList.add('shake-screen');
      setTimeout(function () { document.body.classList.remove('shake-screen'); }, 500);
    }
  });

  /* ===================== HAPPY BIRTHDAY SONG ===================== */
  var songPlaying = false;
  var musicBtn = $('musicBtn');
  var EQ_HTML = '<span class="eq-bars"><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span><span class="eq-bar"></span></span>';

  function playSong() {
    if (songPlaying) return;
    songPlaying = true;
    initAudio();
    musicBtn.classList.add('playing');
    musicBtn.innerHTML = '🎶 Playing Song… ' + EQ_HTML;

    var G4 = 392.00, A4 = 440.00, B4 = 493.88;
    var C5 = 523.25, D5 = 587.33, E5 = 659.25, F5 = 698.46, G5 = 783.99;

    var melody = [
      [G4, 0.5], [G4, 0.5], [A4, 1], [G4, 1], [C5, 1], [B4, 2],
      [G4, 0.5], [G4, 0.5], [A4, 1], [G4, 1], [D5, 1], [C5, 2],
      [G4, 0.5], [G4, 0.5], [G5, 1], [E5, 1], [C5, 1], [B4, 1], [A4, 1],
      [F5, 0.5], [F5, 0.5], [E5, 1], [C5, 1], [D5, 1], [C5, 2.5]
    ];

    var t = audioCtx.currentTime + 0.05;
    var beat = 0.38;

    melody.forEach(function (note) {
      var f = note[0], b = note[1];
      // Main melody voice
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.exponentialRampToValueAtTime(0.24, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + b * beat);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + b * beat + 0.04);

      // Soft harmony one octave lower
      var osc2 = audioCtx.createOscillator();
      var gain2 = audioCtx.createGain();
      osc2.type = 'sine';
      osc2.frequency.value = f * 0.5;
      gain2.gain.setValueAtTime(0.001, t);
      gain2.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
      gain2.gain.exponentialRampToValueAtTime(0.001, t + b * beat);
      osc2.connect(gain2).connect(audioCtx.destination);
      osc2.start(t);
      osc2.stop(t + b * beat + 0.04);

      t += b * beat;
    });

    var totalDuration = (t - audioCtx.currentTime) * 1000;
    setTimeout(function () {
      songPlaying = false;
      musicBtn.classList.remove('playing');
      musicBtn.innerHTML = '🎵 Play Birthday Song ' + EQ_HTML;
    }, totalDuration);
  }

  musicBtn.addEventListener('click', playSong);
})();
