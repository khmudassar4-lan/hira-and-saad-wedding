/* =====================================================
   WEDDING INVITATION — main script
   (config.js se data uthata hai: WEDDING)
   ===================================================== */
(function () {
  const $ = (s) => document.querySelector(s);
  const W = WEDDING;
  const mainDate = new Date(W.mainDate);

  /* ---------- 1. Fill text from config ---------- */
  document.title = `${W.bride} & ${W.groom} | Wedding Invitation`;
  $('#gateDate').textContent = W.mainDateText;
  $('#heroDate').textContent = W.mainDateText;
  $('#heroPlace').textContent = W.venueName;
  $('#footDate').textContent = W.mainDateText;
  $('.gate-names').innerHTML = `${W.bride} <em>&</em> ${W.groom}`;
  $('.monogram').innerHTML = `<span>${W.bride[0]}</span><i>&</i><span>${W.groom[0]}</span>`;
  $('#heroNames .n1').textContent = W.bride;
  $('#heroNames .n2').textContent = W.groom;
  $('.names.small').innerHTML = `<span>${W.bride}</span> <i>&</i> <span>${W.groom}</span>`;
  $('#brideName').textContent = W.brideFull;
  $('#groomName').textContent = W.groomFull;
  $('#brideParents').innerHTML = `Daughter of<br /><strong>${W.brideParents}</strong>`;
  $('#groomParents').innerHTML = `Son of<br /><strong>${W.groomParents}</strong>`;
  $('#venueName').textContent = W.venueName;
  $('#venueAddress').textContent = W.venueAddress;
  $('#mapBtn').href = W.mapLink;

  /* ---------- 2. Events timeline ---------- */
  const tl = $('#timeline');
  tl.innerHTML = W.events.map((e) => `
    <div class="tl-item reveal">
      <div class="tl-icon">${e.icon}</div>
      <div class="tl-card">
        <h3>${e.name}</h3>
        <div class="d">${e.date}</div>
        <div class="t">${e.time}</div>
        <div class="p">${e.place}</div>
      </div>
    </div>`).join('');

  /* ---------- 3. Countdown ---------- */
  const cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  const pad = (n) => String(n).padStart(2, '0');
  function setVal(el, v) {
    if (el.textContent !== v) {
      el.textContent = v;
      el.classList.remove('tick');
      void el.offsetWidth;
      el.classList.add('tick');
    }
  }
  function tickCountdown() {
    let diff = mainDate - new Date();
    if (diff < 0) diff = 0;
    const d = Math.floor(diff / 864e5);
    const h = Math.floor((diff % 864e5) / 36e5);
    const m = Math.floor((diff % 36e5) / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    setVal(cd.d, pad(d)); setVal(cd.h, pad(h));
    setVal(cd.m, pad(m)); setVal(cd.s, pad(s));
  }
  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* ---------- 4. Opening: parday -> darwaza -> roshni ---------- */
  const gate = $('#gate');
  const bgm = $('#bgm');
  const musicBtn = $('#musicBtn');
  const openBtn = $('#openBtn');

  openBtn.addEventListener('click', () => {
    openBtn.disabled = true;
    gate.classList.add('clicked');                       // text gayab
    bgm.volume = 0.6;
    bgm.play().then(() => musicBtn.classList.add('playing')).catch(() => {});

    setTimeout(() => gate.classList.add('curtains-open'), 600);   // 1) parday hatain
    setTimeout(() => gate.classList.add('doors-open'), 3300);     // 2) darwaza khule
    setTimeout(() => {                                            // 3) invitation nazar aaye
      document.body.classList.remove('locked');
      burst(window.innerWidth / 2, window.innerHeight / 2, 110);
      gate.classList.add('fade');
      observeReveals();
    }, 5600);
    setTimeout(() => gate.classList.add('gone'), 7300);
  });

  musicBtn.addEventListener('click', () => {
    if (bgm.paused) { bgm.play(); musicBtn.classList.add('playing'); }
    else { bgm.pause(); musicBtn.classList.remove('playing'); }
  });

  /* ---------- 5. Scroll reveal + progress ---------- */
  function observeReveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('show');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach((el, i) => {
      el.style.transitionDelay = (el.closest('.hero-inner') ? i * 0.12 : 0) + 's';
      io.observe(el);
    });
  }
  const bar = $('#progress');
  window.addEventListener('scroll', () => {
    const h = document.documentElement;
    bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + '%';
  }, { passive: true });

  /* ---------- 7. Canvas effects: sparkles + falling petals ---------- */
  const cv = $('#fx');
  const ctx = cv.getContext('2d');
  let w, h, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = cv.width = innerWidth * dpr;
    h = cv.height = innerHeight * dpr;
  }
  resize();
  addEventListener('resize', resize);

  const rand = (a, b) => Math.random() * (b - a) + a;
  const isMobile = innerWidth < 700;

  const sparkles = Array.from({ length: isMobile ? 40 : 80 }, () => ({
    x: rand(0, 1), y: rand(0, 1), r: rand(0.6, 2.2), p: rand(0, Math.PI * 2), s: rand(0.01, 0.03)
  }));

  const petalColors = ['#d8b45c', '#f3dc9a', '#c98b8b', '#e9b9b9'];
  function newPetal(top) {
    return {
      x: rand(0, 1), y: top ? -0.05 : rand(0, 1),
      size: rand(6, 14), vy: rand(0.0006, 0.0016), vx: rand(-0.0003, 0.0003),
      rot: rand(0, 6.28), vr: rand(-0.02, 0.02), sw: rand(0, 6.28),
      c: petalColors[(Math.random() * petalColors.length) | 0]
    };
  }
  const petals = Array.from({ length: isMobile ? 14 : 26 }, () => newPetal(false));
  const bursts = [];

  function burst(x, y, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(2, 9);
      bursts.push({
        x: x * dpr, y: y * dpr, vx: Math.cos(a) * sp * dpr, vy: Math.sin(a) * sp * dpr,
        life: 1, r: rand(1.5, 3.5) * dpr, c: petalColors[(Math.random() * 2) | 0]
      });
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x * w, p.y * h);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.c;
    ctx.globalAlpha = 0.75;
    const s = p.size * dpr;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s, -s * 0.6, s * 0.8, s * 0.7, 0, s);
    ctx.bezierCurveTo(-s * 0.8, s * 0.7, -s, -s * 0.6, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);

    // twinkling sparkles
    sparkles.forEach((s) => {
      s.p += s.s;
      ctx.globalAlpha = 0.25 + Math.abs(Math.sin(s.p)) * 0.75;
      ctx.fillStyle = '#f3dc9a';
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r * dpr, 0, 6.283);
      ctx.fill();
    });

    // falling petals
    petals.forEach((p, i) => {
      p.sw += 0.02;
      p.x += p.vx + Math.sin(p.sw) * 0.0006;
      p.y += p.vy;
      p.rot += p.vr;
      if (p.y > 1.06) petals[i] = newPetal(true);
      drawPetal(p);
    });

    // burst particles
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx; b.y += b.vy; b.vy += 0.12 * dpr; b.vx *= 0.985; b.life -= 0.012;
      if (b.life <= 0) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = b.life;
      ctx.fillStyle = b.c;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  frame();
})();
