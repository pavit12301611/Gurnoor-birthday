/* =========================================================================
 * Gurnoor's Birthday — multi-room party
 * ========================================================================= */
(function () {
  'use strict';

  var NAME = 'GURNOOR';
  var ROOMS = ['cake', 'letter', 'memories', 'gifts', 'quiz', 'games', 'party'];
  var PAGES = ['home'].concat(ROOMS);
  var VISIT_KEY = 'gurnoor_rooms_v1';
  var BALLOON_BEST_KEY = 'gurnoor_balloon_best';

  var REDUCED_MOTION = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (id) { return document.getElementById(id); };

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
    }, ms || 3200);
  }

  /* ===================== STARS ===================== */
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
    if (e.target.closest('button, .polaroid, .gift-card, .modal-overlay, .mem-card, a, .quiz-opt, .room-card')) return;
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

  /* ===================== VISITS / SECRET ===================== */
  var visited = {};
  try {
    visited = JSON.parse(localStorage.getItem(VISIT_KEY) || '{}') || {};
  } catch (e) { visited = {}; }

  function persistVisits() {
    try { localStorage.setItem(VISIT_KEY, JSON.stringify(visited)); } catch (e) {}
  }

  function roomsDone() {
    return ROOMS.every(function (r) { return visited[r]; });
  }

  function updateProgress() {
    var n = ROOMS.filter(function (r) { return visited[r]; }).length;
    var el = $('navProgress');
    if (el) {
      el.textContent = n + '/7';
      el.classList.toggle('is-done', n === 7);
    }
    var box = $('secretBox');
    var hint = $('secretHint');
    var btn = $('secretBtn');
    if (!box) return;
    if (n === 7) {
      box.classList.add('is-ready');
      hint.textContent = 'You walked every room. The vault is open.';
      btn.hidden = false;
    } else {
      box.classList.remove('is-ready');
      hint.textContent = 'Visit every room first. You have ' + n + ' of 7. The counter up top is watching.';
      btn.hidden = true;
    }
  }

  $('secretBtn').addEventListener('click', function () {
    playCheerSound();
    launchConfetti(260);
    openModal(
      '👑 Secret unlocked',
      '<p>You found every room. Official ruling:</p>' +
      '<p><b>Gurnoor is, and will remain, the best sister in the galaxy.</b></p>' +
      '<p>This certificate does not expire. Neither does the party.</p>'
    );
  });

  /* ===================== ROUTER ===================== */
  var currentPage = 'home';
  var ambientOn = false;

  function showPage(id, push) {
    if (PAGES.indexOf(id) === -1) id = 'home';
    currentPage = id;

    document.querySelectorAll('.page').forEach(function (p) {
      p.classList.toggle('active', p.id === 'page-' + id);
    });
    document.querySelectorAll('[data-page]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-page') === id);
    });

    if (id !== 'home') {
      visited[id] = true;
      persistVisits();
    }
    updateProgress();

    document.title = id === 'home'
      ? 'Happy Birthday Gurnoor 🎂'
      : (id.charAt(0).toUpperCase() + id.slice(1) + ' · Happy Birthday Gurnoor');

    window.scrollTo(0, 0);

    if (push !== false) {
      var hash = '#' + id;
      if (location.hash !== hash) history.pushState({ page: id }, '', hash);
    }

    if (id === 'home' || id === 'party') startAmbientBalloons();
    if (id === 'games') startAmbientBalloons();
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-page]');
    if (!btn) return;
    e.preventDefault();
    playPopSound();
    showPage(btn.getAttribute('data-page'));
  });

  window.addEventListener('popstate', function () {
    var id = (location.hash || '#home').slice(1);
    showPage(id, false);
  });

  $('startTourBtn').addEventListener('click', function () {
    playPopSound();
    launchConfetti(80);
    showPage('cake');
  });

  $('homeConfettiBtn').addEventListener('click', function () {
    playPopSound();
    launchConfetti(220);
  });

  /* ===================== CAKE ===================== */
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
      cakeInstruction.innerHTML = '✨ <b>WOOHOO!</b> Wish locked in. ✨';
      wishGrantedMsg.classList.add('show');
      blowBtn.hidden = true;
      relightBtn.hidden = false;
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
    cakeInstruction.innerHTML = '🕯️ Three candles, one birthday girl. Ready when you are.';
    blowBtn.hidden = false;
    relightBtn.hidden = true;
  }

  blowBtn.addEventListener('click', blowOutCandles);
  relightBtn.addEventListener('click', relightCandles);
  $('cakeStage').addEventListener('click', function () {
    if (!candlesBlown) blowOutCandles();
    else relightCandles();
  });

  /* ===================== LETTER ===================== */
  $('rereadLetterBtn').addEventListener('click', function () {
    playPopSound();
    var body = $('letterBody');
    body.style.animation = 'none';
    void body.offsetWidth;
    body.style.animation = 'fadeUp 0.7s ease';
    showToast('Still true the second time. 💜');
  });

  /* ===================== GIFTS ===================== */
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

  /* ===================== POLAROIDS ===================== */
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

  /* ===================== QUIZ ===================== */
  var QUIZ = [
    {
      q: 'Gurnoor’s official job title is…',
      opts: ['Professional vibe curator', 'CEO of being iconic', 'Head of the sister department', 'All of the above'],
      a: 3
    },
    {
      q: 'The Vogue-arch photo proves what, exactly?',
      opts: ['She is the main character', 'Florals fear her', 'The camera works for her', 'All of the above'],
      a: 3
    },
    {
      q: 'If Gurnoor had a registered superpower it would be…',
      opts: ['Room-brightening smile', 'Looking like a cover on a Tuesday', 'Turning snow into a photoshoot', 'Obviously all of them'],
      a: 3
    },
    {
      q: 'Best way to celebrate her birthday?',
      opts: ['Cake + wish', 'Confetti cannon', 'This entire website', 'Yes. All of it.'],
      a: 3
    },
    {
      q: 'Who is the best sister ever?',
      opts: ['Gurnoor', 'Gurnoor.', 'GURNOOR', 'Still Gurnoor'],
      a: 0
    }
  ];

  var quizIndex = 0;
  var quizScore = 0;
  var quizLocked = false;

  function renderQuiz() {
    quizLocked = false;
    $('quizWrap').hidden = false;
    $('quizResult').hidden = true;
    var item = QUIZ[quizIndex];
    $('quizStep').textContent = 'Question ' + (quizIndex + 1) + ' of ' + QUIZ.length;
    $('quizBar').style.width = (((quizIndex) / QUIZ.length) * 100) + '%';
    $('quizQ').textContent = item.q;
    var box = $('quizOptions');
    box.innerHTML = '';
    item.opts.forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'quiz-opt';
      b.textContent = text;
      b.addEventListener('click', function () { answerQuiz(i, b); });
      box.appendChild(b);
    });
  }

  function answerQuiz(choice, btn) {
    if (quizLocked) return;
    quizLocked = true;
    var item = QUIZ[quizIndex];
    var opts = $('quizOptions').querySelectorAll('.quiz-opt');
    opts[item.a].classList.add('correct');
    if (choice === item.a) {
      quizScore++;
      playCheerSound();
    } else {
      btn.classList.add('wrong');
      playPopSound();
    }
    setTimeout(function () {
      quizIndex++;
      if (quizIndex >= QUIZ.length) finishQuiz();
      else renderQuiz();
    }, 700);
  }

  function finishQuiz() {
    $('quizWrap').hidden = true;
    $('quizResult').hidden = false;
    $('quizBar').style.width = '100%';
    var title = quizScore === QUIZ.length ? 'Perfect score. Of course.' : 'Certified Gurnoor Scholar';
    $('quizResultTitle').textContent = title;
    $('quizResultBody').innerHTML =
      'You scored <b>' + quizScore + '/' + QUIZ.length + '</b>. ' +
      (quizScore === QUIZ.length
        ? 'You clearly know the subject matter: one iconic sister.'
        : 'Even the “wrong” answers were still about how great she is. That’s the quiz.');
    launchConfetti(180);
    playCheerSound();
  }

  $('quizRetryBtn').addEventListener('click', function () {
    quizIndex = 0;
    quizScore = 0;
    playPopSound();
    renderQuiz();
  });

  renderQuiz();

  /* ===================== BALLOON POP ===================== */
  var poppedCount = 0;
  var balloonBest = 0;
  try { balloonBest = parseInt(localStorage.getItem(BALLOON_BEST_KEY) || '0', 10) || 0; } catch (e) {}
  $('balloonBestBadge').textContent = 'Best: ' + balloonBest;

  function spawnPopBalloon() {
    if (REDUCED_MOTION) return;
    var emojis = ['🎈', '💖', '🌟', '🎊', '🎉', '💜'];
    var b = document.createElement('div');
    b.className = 'pop-balloon';
    b.setAttribute('role', 'button');
    b.setAttribute('aria-label', 'Pop this balloon');
    b.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    b.style.left = (5 + Math.random() * 85) + 'vw';
    b.style.animationDuration = (6 + Math.random() * 5) + 's';
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      playPopSound();
      createClickSparkles(e.clientX, e.clientY);
      b.remove();
      poppedCount++;
      $('balloonScoreBadge').textContent = 'Balloons popped: ' + poppedCount;
      if (poppedCount > balloonBest) {
        balloonBest = poppedCount;
        $('balloonBestBadge').textContent = 'Best: ' + balloonBest;
        try { localStorage.setItem(BALLOON_BEST_KEY, String(balloonBest)); } catch (err) {}
      }
    });
    document.body.appendChild(b);
    setTimeout(function () { b.remove(); }, 12000);
  }

  $('releaseBalloonsBtn').addEventListener('click', function () {
    playPopSound();
    var n = 10;
    for (var i = 0; i < n; i++) {
      (function (i) { setTimeout(spawnPopBalloon, i * 180); })(i);
    }
  });

  $('resetBalloonsBtn').addEventListener('click', function () {
    poppedCount = 0;
    $('balloonScoreBadge').textContent = 'Balloons popped: 0';
    playPopSound();
  });

  /* ===================== MEMORY MATCH ===================== */
  var MEM_ICONS = ['🎂', '👑', '💜', '🎈'];
  var memoryMoves = 0;
  var memoryLock = false;
  var flipped = [];

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildMemory() {
    memoryMoves = 0;
    memoryLock = false;
    flipped = [];
    $('memoryMoves').textContent = 'Moves: 0';
    $('memoryStatus').textContent = 'Find 4 pairs';
    var deck = shuffle(MEM_ICONS.concat(MEM_ICONS));
    var grid = $('memoryGrid');
    grid.innerHTML = '';
    deck.forEach(function (icon, idx) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'mem-card';
      card.setAttribute('aria-label', 'Memory card ' + (idx + 1));
      card.dataset.icon = icon;
      card.innerHTML = '<span class="mem-back">?</span><span class="mem-face">' + icon + '</span>';
      card.addEventListener('click', function () { flipMemory(card); });
      grid.appendChild(card);
    });
  }

  function flipMemory(card) {
    if (memoryLock || card.classList.contains('is-flipped') || card.classList.contains('is-matched')) return;
    card.classList.add('is-flipped');
    playPopSound();
    flipped.push(card);
    if (flipped.length < 2) return;

    memoryMoves++;
    $('memoryMoves').textContent = 'Moves: ' + memoryMoves;
    memoryLock = true;

    if (flipped[0].dataset.icon === flipped[1].dataset.icon) {
      flipped[0].classList.add('is-matched');
      flipped[1].classList.add('is-matched');
      flipped = [];
      memoryLock = false;
      var left = $('memoryGrid').querySelectorAll('.mem-card:not(.is-matched)').length;
      if (left === 0) {
        $('memoryStatus').textContent = 'You won!';
        launchConfetti(160);
        playCheerSound();
      }
    } else {
      setTimeout(function () {
        flipped[0].classList.remove('is-flipped');
        flipped[1].classList.remove('is-flipped');
        flipped = [];
        memoryLock = false;
      }, 650);
    }
  }

  $('memoryResetBtn').addEventListener('click', function () {
    playPopSound();
    buildMemory();
  });
  buildMemory();

  /* ===================== AMBIENT BALLOONS ===================== */
  var BALLOON_EMOJIS = ['🎈', '🎉', '💖', '🎊', '🌟', '💜', '👑'];
  var ambientTimer = null;

  function startAmbientBalloons() {
    if (REDUCED_MOTION || ambientOn) return;
    ambientOn = true;
    ambientTimer = setInterval(function () {
      if (document.hidden) return;
      if (currentPage !== 'home' && currentPage !== 'party' && currentPage !== 'games') return;
      var b = document.createElement('div');
      b.className = 'balloon';
      b.textContent = BALLOON_EMOJIS[Math.floor(Math.random() * BALLOON_EMOJIS.length)];
      b.style.left = Math.random() * 92 + 'vw';
      b.style.animationDuration = (7 + Math.random() * 6) + 's';
      b.style.fontSize = (2.2 + Math.random() * 1.8) + 'rem';
      document.body.appendChild(b);
      setTimeout(function () { b.remove(); }, 13000);
    }, 1100);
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

  /* ===================== CONFETTI ===================== */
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
    if (parts.length) requestAnimationFrame(animateConfetti);
    else {
      animating = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  $('confettiBtn').addEventListener('click', function () {
    playPopSound();
    launchConfetti(220);
  });

  /* ===================== WHEEL ===================== */
  var PRIZES = [
    { label: 'Hug', text: 'Free hug, redeemable immediately. No refunds, only extra hugs.' },
    { label: 'Boba', text: 'Boba / coffee / treat on the house. Sibling tab is open.' },
    { label: 'Movie', text: 'Movie night: you pick the film. Veto power revoked.' },
    { label: 'Win', text: 'You win the next argument. Automatically. In writing.' },
    { label: 'Dance', text: 'Mandatory dance break. The birthday song is already loaded.' },
    { label: 'Icon', text: 'Official title granted: Main Character of the Year.' },
    { label: 'Cake', text: 'Extra slice. Hypothetical, spiritual, or actual — your call.' },
    { label: 'Wish', text: 'One bonus wish. The candles already heard you, but sure.' }
  ];
  var wheelAngle = 0;
  var spinning = false;

  $('spinBtn').addEventListener('click', function () {
    if (spinning) return;
    spinning = true;
    playPopSound();
    var slice = 360 / PRIZES.length;
    var pick = Math.floor(Math.random() * PRIZES.length);
    // Pointer is at the top. Rotate so the center of `pick` lands there.
    var target = 360 - (pick * slice + slice / 2);
    var extraTurns = 5 + Math.floor(Math.random() * 3);
    var currentMod = ((wheelAngle % 360) + 360) % 360;
    var delta = (target - currentMod + 360) % 360;
    wheelAngle += extraTurns * 360 + delta;
    $('wheel').style.transform = 'rotate(' + wheelAngle + 'deg)';
    $('wheelResult').textContent = 'Spinning…';

    setTimeout(function () {
      spinning = false;
      var prize = PRIZES[pick];
      $('wheelResult').textContent = prize.label + ' — ' + prize.text;
      launchConfetti(120);
      playCheerSound();
      if (prize.label === 'Dance') playSong();
    }, REDUCED_MOTION ? 200 : 4100);
  });

  /* ===================== MODAL ===================== */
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
      '<div style="font-family:\'Fredoka\',sans-serif;font-size:1.2rem;color:#ffd166;">' + caption + '</div>';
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

  /* ===================== AUDIO ===================== */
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
      var notes = [523.25, 659.25, 783.99, 1046.50];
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

  /* ===================== BOOT ===================== */
  var start = (location.hash || '#home').slice(1);
  showPage(start, false);
  startAmbientBalloons();
  document.title = 'Happy Birthday ' + NAME.charAt(0) + NAME.slice(1).toLowerCase() + '! 🎂';
})();
