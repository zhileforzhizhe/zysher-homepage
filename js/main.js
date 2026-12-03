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

  /* ---------- 页脚：运行时间 ---------- */
  try {
    var rtEl = document.getElementById('run-time');
    if (rtEl) {
      var startAt = new Date('2026-12-03T12:48:00+08:00').getTime();
      var padNum = function (n) { return n < 10 ? '0' + n : '' + n; };
      var tickRT = function () {
        var s = Math.max(0, Math.floor((Date.now() - startAt) / 1000));
        var d = Math.floor(s / 86400);
        var h = Math.floor((s % 86400) / 3600);
        var m = Math.floor((s % 3600) / 60);
        rtEl.textContent = '已运行 ' + d + ' 天 ' + h + ' 小时 ' + padNum(m) + ' 分';
      };
      tickRT();
      setInterval(tickRT, 30000);
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 深浅色切换 ---------- */
  try {
    var rootEl = document.documentElement;
    var themeBtn = document.getElementById('theme-btn');
    var themeMeta = document.querySelector('meta[name="theme-color"]');

    function giscusThemeUrl() {
      return 'https://zhileforzhizhe.github.io/zysher-homepage/assets/giscus' +
        (rootEl.classList.contains('dark') ? '-dark' : '') + '.css?v=1';
    }
    function syncGiscusTheme() {
      var f = document.querySelector('.giscus-wrap iframe');
      if (f && f.contentWindow) {
        try {
          f.contentWindow.postMessage({ giscus: { setConfig: { theme: giscusThemeUrl() } } }, 'https://giscus.app');
        } catch (err) { /* 忽略 */ }
      }
    }
    function applyThemeMeta() {
      if (themeMeta) themeMeta.setAttribute('content', rootEl.classList.contains('dark') ? '#131312' : '#FAFAF7');
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        rootEl.classList.toggle('dark');
        try {
          localStorage.setItem('theme', rootEl.classList.contains('dark') ? 'dark' : 'light');
        } catch (err) { /* 无痕模式等 */ }
        applyThemeMeta();
        syncGiscusTheme();
      });
    }
    applyThemeMeta();

    /* giscus iframe 加载完成后把主题对齐当前深浅色 */
    var giscusWrap = document.querySelector('.giscus-wrap');
    if (giscusWrap && 'MutationObserver' in window) {
      var giscusHooked = false;
      new MutationObserver(function () {
        var f = giscusWrap.querySelector('iframe');
        if (f && !giscusHooked) {
          giscusHooked = true;
          f.addEventListener('load', syncGiscusTheme);
        }
      }).observe(giscusWrap, { childList: true, subtree: true });
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 粒子背景：清晰实心尘埃，双层景深，鼠标/触摸推斥连线，滚动漂移 ---------- */
  try {
    var cv = document.getElementById('fx');
    if (cv && !reduceMotion) {
      var ctx = cv.getContext('2d');
      var DPR = Math.min(2, window.devicePixelRatio || 1);
      var W, H, dots = [];
      var mx = -9000, my = -9000;
      var lastScrollY = scrollY;

      function resize() {
        W = innerWidth; H = innerHeight;
        cv.width = W * DPR; cv.height = H * DPR;
        cv.style.width = W + 'px'; cv.style.height = H + 'px';
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        var n = Math.max(34, Math.min(70, Math.round(W * H / 26000)));
        dots = [];
        for (var i = 0; i < n; i++) {
          var near = Math.random() < 0.4;
          dots.push({
            x: Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.18,
            vy: (Math.random() - 0.5) * 0.18,
            r: near ? 1.3 + Math.random() * 1.4 : 0.8 + Math.random() * 0.9,
            z: near ? 1 : 0.42,
            a: near ? 0.44 + Math.random() * 0.3 : 0.24 + Math.random() * 0.18,
            ph: Math.random() * 6.28,
            sp: 0.4 + Math.random() * 0.8
          });
        }
      }

      function setPointer(x, y) { mx = x; my = y; }
      addEventListener('mousemove', function (e) { setPointer(e.clientX, e.clientY); }, { passive: true });
      addEventListener('mouseleave', function () { mx = my = -9000; });
      /* 触摸：指尖同样推开粒子、牵出细线 */
      addEventListener('touchstart', function (e) { var t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); }, { passive: true });
      addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) setPointer(t.clientX, t.clientY); }, { passive: true });
      addEventListener('touchend', function () { mx = my = -9000; });
      /* 滚动时粒子像被轻轻带起（景深滞后） */
      addEventListener('scroll', function () {
        var dy = scrollY - lastScrollY;
        lastScrollY = scrollY;
        if (Math.abs(dy) < 140) {
          for (var i = 0; i < dots.length; i++) {
            dots[i].y += dy * dots[i].z * 0.18;
          }
        }
      }, { passive: true });

      var t0 = Date.now();
      /* 粒子颜色跟随深浅色主题 */
      var inkColor = '#1A1A1A';
      function syncInk() {
        inkColor = document.documentElement.classList.contains('dark') ? '#E8E8E3' : '#1A1A1A';
      }
      syncInk();
      if ('MutationObserver' in window) {
        new MutationObserver(syncInk).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      }
      function tick() {
        var t = (Date.now() - t0) / 1000;
        ctx.clearRect(0, 0, W, H);
        var i, j, d, d2, dx, dy, dist, dd, f;
        /* 近景粒子之间的细线 */
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          if (d.z < 1) continue;
          for (j = i + 1; j < dots.length; j++) {
            d2 = dots[j];
            if (d2.z < 1) continue;
            dx = d.x - d2.x; dy = d.y - d2.y;
            dist = dx * dx + dy * dy;
            if (dist < 11000) {
              ctx.globalAlpha = (1 - dist / 11000) * 0.1;
              ctx.strokeStyle = inkColor;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(d.x, d.y);
              ctx.lineTo(d2.x, d2.y);
              ctx.stroke();
            }
          }
        }
        /* 光标 / 指尖 与附近粒子的连线 */
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          dx = d.x - mx; dy = d.y - my;
          dist = dx * dx + dy * dy;
          if (dist < 15000) {
            dd = Math.sqrt(dist) || 1;
            ctx.globalAlpha = (1 - dd / 122) * 0.17 * d.z;
            ctx.strokeStyle = inkColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }
        /* 粒子本体：被推开 + 漂移 + 呼吸明暗 */
        for (i = 0; i < dots.length; i++) {
          d = dots[i];
          dx = d.x - mx; dy = d.y - my;
          dist = dx * dx + dy * dy;
          if (dist < 14400 && dist > 0.01) {
            dd = Math.sqrt(dist);
            f = (1 - dd / 120) * 0.6 * d.z;
            d.x += (dx / dd) * f;
            d.y += (dy / dd) * f;
          }
          d.x += d.vx; d.y += d.vy;
          if (d.x < -20) d.x = W + 20;
          if (d.x > W + 20) d.x = -20;
          if (d.y < -20) d.y = H + 20;
          if (d.y > H + 20) d.y = -20;
          var breathe = 0.72 + 0.28 * Math.sin(t * d.sp + d.ph);
          ctx.globalAlpha = d.a * breathe;
          ctx.fillStyle = inkColor;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, 6.2832);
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
          var dd = parseFloat(el.getAttribute('data-d')) || 1;
          var tx = nx * dd * 7;
          var ty = ny * dd * 5;
          var m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(el.style.transform || '');
          var ox = m ? parseFloat(m[1]) : 0;
          var oy = m ? parseFloat(m[2]) : 0;
          el.style.transform = 'translate(' + (ox + (tx - ox) * 0.08) + 'px, ' + (oy + (ty - oy) * 0.08) + 'px)';
        }
        requestAnimationFrame(letterLoop);
      })();
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 卡片 3D 倾斜 + 高光跟随 ---------- */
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

  /* ---------- 首屏句子：逐字打出 ---------- */
  try {
    var heroLine = document.querySelector('.hero-line');
    if (heroLine && !reduceMotion) {
      var fullLine = heroLine.textContent.trim();
      var caret = document.createElement('span');
      caret.className = 'tw-caret';
      heroLine.textContent = '';
      heroLine.appendChild(caret);
      var li = 0;
      var typeLine = function () {
        if (li <= fullLine.length) {
          heroLine.textContent = fullLine.slice(0, li);
          heroLine.appendChild(caret);
          li += 1;
          setTimeout(typeLine, 95);
        } else if (caret.parentNode) {
          setTimeout(function () { caret.remove(); }, 2000);
        }
      };
      setTimeout(typeLine, 900);
    }
  } catch (e) { /* 忽略 */ }

  /* ---------- 限高容器：超出才出现展开按钮，内容少时自动隐藏 ---------- */
  try {
    document.querySelectorAll('.clip[data-clip]').forEach(function (clip) {
      var btn = clip.parentElement.querySelector('.clip-toggle');
      var maxH = parseFloat(clip.getAttribute('data-clip')) || 300;
      clip.style.maxHeight = maxH + 'px';
      if (!btn) return;

      function refresh() {
        var over = clip.scrollHeight > maxH + 8;
        if (clip.classList.contains('open')) {
          btn.style.display = '';
          btn.textContent = btn.getAttribute('data-collapse') || '收起';
          /* 打开时贴合真实内容高度，收起动画才流畅 */
          clip.style.maxHeight = (clip.scrollHeight + 40) + 'px';
        } else {
          btn.textContent = btn.getAttribute('data-expand') || '展开';
          btn.style.display = over ? '' : 'none';
        }
        clip.classList.toggle('clipped', over && !clip.classList.contains('open'));
      }

      clip._refresh = refresh;

      btn.addEventListener('click', function () {
        toggleClip(clip);
      });

      /* 内容尺寸变化（留言组件加载/长高）时自动重新判断 */
      if ('ResizeObserver' in window) {
        new ResizeObserver(refresh).observe(clip.firstElementChild || clip);
      }
      refresh();
      setTimeout(refresh, 1500);
      setTimeout(refresh, 4000);
    });

    /* 悬浮收起按钮：只要有板块处于展开状态就常驻屏幕下方，随时可收回 */
    var pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'collapse-pill';
    pill.setAttribute('aria-label', '收起');
    pill.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>收起';
    document.body.appendChild(pill);

    function syncPill() {
      pill.classList.toggle('show', !!document.querySelector('.clip.open'));
    }

    function toggleClip(clip) {
      if (clip.classList.contains('open')) {
        clip.classList.remove('open');
        clip.style.maxHeight = (parseFloat(clip.getAttribute('data-clip')) || 300) + 'px';
      } else {
        /* 同时只展开一个，悬浮按钮才有唯一指向 */
        document.querySelectorAll('.clip.open').forEach(function (o) {
          o.classList.remove('open');
          o.style.maxHeight = (parseFloat(o.getAttribute('data-clip')) || 300) + 'px';
          if (o._refresh) o._refresh();
        });
        clip.classList.add('open');
        clip.style.maxHeight = (clip.scrollHeight + 40) + 'px';
      }
      if (clip._refresh) clip._refresh();
      syncPill();
    }

    pill.addEventListener('click', function () {
      var cur = document.querySelector('.clip.open');
      if (cur) {
        /* 收回后滚回该板块开头，视线不至于悬在半空 */
        var top = cur.getBoundingClientRect().top + scrollY - 96;
        cur.classList.remove('open');
        cur.style.maxHeight = (parseFloat(cur.getAttribute('data-clip')) || 300) + 'px';
        if (cur._refresh) cur._refresh();
        scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      syncPill();
    });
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
