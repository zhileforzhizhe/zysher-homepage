/* 全部功能各自独立，一处出错不影响其他 */
function ready(fn) { document.readyState !== 'loading' ? fn() : document.addEventListener('DOMContentLoaded', fn); }

ready(function () {
  var finePointer = matchMedia('(pointer: fine)').matches;
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* ---------- 交互粒子（鼠标推开 + 光标连线） ---------- */
  try {
    var cv = document.getElementById('fx');
    if (cv && !reduceMotion) {
      var ctx = cv.getContext('2d');
      var W, H, dots = [];
      var mx = -9999, my = -9999;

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

      addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
      addEventListener('mouseleave', function () { mx = -9999; my = -9999; });

      var R = 130, R2 = R * R;
      function tick() {
        ctx.clearRect(0, 0, W, H);
        var i, j, d, a, b, dx, dy, dist;
        /* 粒子间连线 */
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
        /* 光标与附近粒子连线 */
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          dx = d.x - mx; dy = d.y - my;
          dist = dx * dx + dy * dy;
          if (dist < 12100) {
            var dd = Math.sqrt(dist) || 1;
            ctx.globalAlpha = (1 - dd / 110) * 0.10;
            ctx.strokeStyle = '#1A1A1A';
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }
        /* 更新并绘制粒子（被鼠标推开） */
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          dx = d.x - mx; dy = d.y - my;
          dist = dx * dx + dy * dy;
          if (dist < R2 && dist > 0.01) {
            var dd2 = Math.sqrt(dist);
            var force = (1 - dd2 / R) * 0.5;
            d.x += (dx / dd2) * force;
            d.y += (dy / dd2) * force;
          }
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

  /* ---------- 光标光圈（difference 反色） ---------- */
  try {
    var ring = document.querySelector('.cursor-ring');
    if (ring && finePointer && !reduceMotion) {
      var rx = innerWidth / 2, ry = innerHeight / 2, cx = rx, cy = ry;
      addEventListener('mousemove', function (e) {
        cx = e.clientX; cy = e.clientY;
        ring.classList.add('on');
      }, { passive: true });
      (function ringLoop() {
        rx += (cx - rx) * 0.18;
        ry += (cy - ry) * 0.18;
        var half = ring.offsetWidth / 2;
        ring.style.transform = 'translate(' + (rx - half) + 'px, ' + (ry - half) + 'px)';
        requestAnimationFrame(ringLoop);
      })();
  /* ---------- 光标光圈悬停元素 ---------- */
      document.querySelectorAll('a, button, .t-card, .g-item').forEach(function (el) {
        el.addEventListener('mouseenter', function () { ring.classList.add('big'); });
        el.addEventListener('mouseleave', function () { ring.classList.remove('big'); });
      });
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 首屏标题字母视差（跟随鼠标） ---------- */
  try {
    var letters = document.querySelectorAll('.title .ltr');
    if (letters.length && finePointer && !reduceMotion) {
      var nx = 0, ny = 0;
      addEventListener('mousemove', function (e) {
        nx = e.clientX / innerWidth - 0.5;
        ny = e.clientY / innerHeight - 0.5;
      }, { passive: true });
      (function letterLoop() {
        for (var i = 0; i < letters.length; i++) {
          var el = letters[i];
          var d = parseFloat(el.getAttribute('data-d')) || 1;
          var tx = nx * d * 7;
          var ty = ny * d * 5;
          var m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(el.style.transform || '');
          var ox = m ? parseFloat(m[1]) : 0;
          var oy = m ? parseFloat(m[2]) : 0;
          el.style.transform = 'translate(' + (ox + (tx - ox) * 0.08) + 'px, ' + (oy + (ty - oy) * 0.08) + 'px)';
        }
        requestAnimationFrame(letterLoop);
      })();
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 作品卡 3D 倾斜 + 高光跟随 ---------- */
  try {
    if (finePointer && !reduceMotion) {
      document.querySelectorAll('.t-card').forEach(function (card) {
        card.addEventListener('mousemove', function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transition = 'border-color .3s, box-shadow .3s';
          card.style.transform = 'perspective(750px) rotateX(' + (-py * 7) + 'deg) rotateY(' + (px * 9) + 'deg) translateY(-4px)';
          card.style.setProperty('--mx', ((px + 0.5) * 100) + '%');
          card.style.setProperty('--my', ((py + 0.5) * 100) + '%');
        });
        card.addEventListener('mouseleave', function () {
          card.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1), border-color .3s, box-shadow .3s';
          card.style.transform = '';
        });
      });
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 磁吸按钮 ---------- */
  try {
    if (finePointer && !reduceMotion) {
      document.querySelectorAll('.magnetic').forEach(function (btn) {
        btn.addEventListener('mousemove', function (e) {
          var r = btn.getBoundingClientRect();
          var x = e.clientX - r.left - r.width / 2;
          var y = e.clientY - r.top - r.height / 2;
          btn.style.transform = 'translate(' + (x * 0.18) + 'px, ' + (y * 0.28) + 'px)';
        });
        btn.addEventListener('mouseleave', function () {
          btn.style.transition = 'transform .4s cubic-bezier(.2,.7,.2,1)';
          btn.style.transform = '';
          setTimeout(function () { btn.style.transition = ''; }, 420);
        });
      });
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 点击涟漪 ---------- */
  try {
    if (!reduceMotion) {
      document.addEventListener('click', function (e) {
        var r = document.createElement('span');
        r.className = 'ripple';
        r.style.left = e.clientX + 'px';
        r.style.top = e.clientY + 'px';
        document.body.appendChild(r);
        setTimeout(function () { r.remove(); }, 720);
      });
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 首屏滚动视差 ---------- */
  try {
    var heroInner = document.querySelector('.hero-inner');
    if (heroInner && !reduceMotion) {
      addEventListener('scroll', function () {
        var y = scrollY;
        if (y < innerHeight * 1.2) {
          heroInner.style.transform = 'translate3d(0, ' + y * 0.28 + 'px, 0)';
          heroInner.style.opacity = Math.max(0, 1 - y / (innerHeight * 0.75));
        }
      }, { passive: true });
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
