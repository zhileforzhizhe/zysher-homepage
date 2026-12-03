/* 全部功能各自独立，一处出错不影响其他 */
function ready(fn) { document.readyState !== 'loading' ? fn() : document.addEventListener('DOMContentLoaded', fn); }

ready(function () {

  /* ---------- 导航 ---------- */
  try {
    var nav = document.getElementById('nav');
    var navLinks = document.getElementById('nav-links');
    var burger = document.getElementById('burger');
    var progress = document.getElementById('progress');
    var toTop = document.getElementById('totop');

    if (burger && navLinks) {
      burger.addEventListener('click', function () {
        burger.classList.toggle('open');
        navLinks.classList.toggle('open');
      });
      navLinks.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          burger.classList.remove('open');
          navLinks.classList.remove('open');
        });
      });
    }

    addEventListener('scroll', function () {
      var y = scrollY;
      if (nav) nav.classList.toggle('scrolled', y > 30);
      if (toTop) toTop.classList.toggle('show', y > 600);
      if (progress) {
        var max = document.documentElement.scrollHeight - innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      }
    }, { passive: true });

    if (toTop) toTop.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });
  } catch (e) { /* 忽略 */ }

  /* ---------- 粒子（黑白尘埃，克制） ---------- */
  try {
    var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var cv = document.getElementById('fx');
    if (cv && !reduceMotion) {
      var ctx = cv.getContext('2d');
      var W, H, dots = [];

      function resize() {
        W = cv.width = innerWidth;
        H = cv.height = innerHeight;
        var n = Math.min(55, Math.floor(W * H / 26000));
        dots = [];
        for (var i = 0; i < n; i++) {
          dots.push({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.22,
            vy: (Math.random() - 0.5) * 0.22,
            r: 0.8 + Math.random() * 1.6,
            a: 0.10 + Math.random() * 0.22
          });
        }
      }

      function tick() {
        ctx.clearRect(0, 0, W, H);
        var i, j, d, a, b, dx, dy, dist;
        /* 连线 */
        for (i = 0; i < dots.length; i++) {
          for (j = i + 1; j < dots.length; j++) {
            a = dots[i]; b = dots[j];
            dx = a.x - b.x; dy = a.y - b.y;
            dist = dx * dx + dy * dy;
            if (dist < 10500) {
              ctx.globalAlpha = (1 - dist / 10500) * 0.05;
              ctx.strokeStyle = '#1A1A1A';
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
        /* 粒子 */
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          d.x += d.vx; d.y += d.vy;
          if (d.x < -8) d.x = W + 8;
          if (d.x > W + 8) d.x = -8;
          if (d.y < -8) d.y = H + 8;
          if (d.y > H + 8) d.y = -8;
          ctx.globalAlpha = d.a;
          ctx.fillStyle = '#1A1A1A';
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(tick);
      }

      resize();
      addEventListener('resize', resize);
      requestAnimationFrame(tick);
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 区块高亮 ---------- */
  try {
    var navLinks2 = document.getElementById('nav-links');
    if (navLinks2) {
      var linkMap = new Map(
        Array.prototype.map.call(navLinks2.querySelectorAll('a'), function (a) {
          return [a.getAttribute('href').slice(1), a];
        })
      );
      var secObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          linkMap.forEach(function (a) { a.classList.remove('active'); });
          var link = linkMap.get(en.target.id);
          if (link) link.classList.add('active');
        });
      }, { rootMargin: '-38% 0px -55% 0px' });
      document.querySelectorAll('section[id]').forEach(function (s) { secObserver.observe(s); });
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 滚动浮现 ---------- */
  try {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        revealObserver.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });
  } catch (e) {
    /* 兜底：JS 异常时保证所有内容可见 */
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

});
