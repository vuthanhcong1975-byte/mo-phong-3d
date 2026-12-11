/* Đồng bộ giao diện các trang mô phỏng theo mẫu "Cấu tạo nguyên tử".
   Tự tìm các bảng nổi (panel) của trang và áp kiểu thẻ trắng bo góc chung. */
(function () {
  var GAP = 12;
  var css = [
    'html,body{background:#dfe6ef !important}',
    ':root,:root[data-theme]{--bg:#dfe6ef !important}',
    '.ui-clear{background:transparent !important}',
    'body{font-family:"Segoe UI","Be Vietnam Pro",system-ui,-apple-system,Roboto,Arial,sans-serif}',
    '.ui-card{background:#fff !important;border:1px solid #e5e7eb !important;border-radius:14px !important;',
    'box-shadow:0 6px 22px rgba(31,41,55,.07),0 1px 2px rgba(31,41,55,.05) !important;',
    'backdrop-filter:none !important;-webkit-backdrop-filter:none !important;color:#1f2937}',
    '.ui-card,.ui-card :not(code):not(kbd):not(pre):not(svg *){font-family:"Segoe UI","Be Vietnam Pro",system-ui,-apple-system,Roboto,Arial,sans-serif !important}',
    '.ui-card .ui-card{box-shadow:none !important;border-radius:10px !important}',
    '.ui-card button{border-radius:8px !important;font-family:inherit !important}',
    '.ui-card h1{font-weight:800 !important;letter-spacing:.04em}'
  ].join('');
  var st = document.createElement('style'); st.id = 'site-ui-css'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);

  function rgba(c) { var m = c.match(/[\d.]+/g); if (!m) return null; return m.map(Number).concat(m.length < 4 ? [1] : []); }
  function lum(a) { return (0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]) / 255; }
  function px(v) { return /px$/.test(v) ? parseFloat(v) : null; }

  function scan() {
    var W = innerWidth, H = innerHeight;
    var all = document.body ? document.body.querySelectorAll('*') : [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (el.classList.contains('ui-card') || el.classList.contains('ui-clear') || el.dataset.uiSkip) continue;
      var tag = el.tagName;
      if (/^(CANVAS|SCRIPT|STYLE|svg|BUTTON|INPUT|SELECT|LABEL|SPAN|B|I|A|P|LI|UL|TD|TR|TABLE|IMG)$/.test(tag)) continue;
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.display === 'inline') continue;
      var pos = cs.position === 'absolute' || cs.position === 'fixed';
      var pcs = el.parentElement ? getComputedStyle(el.parentElement) : null;
      var flexKid = !pos && pcs && /flex|grid/.test(pcs.display);
      if (!pos && !flexKid) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 140 || r.height < 36) continue;
      var bg = rgba(cs.backgroundColor), img = cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage);
      var big = r.width * r.height > W * H * 0.4;
      if (big) {                                                        // lớp nền lớn: cho trong suốt
        if ((bg && bg[3] > 0.2 && lum(bg) > 0.75) || img) el.classList.add('ui-clear');
        continue;
      }
      if (!bg || bg[3] < 0.35 || lum(bg) < 0.75) continue;             // chỉ bảng nền sáng
      var tc = rgba(cs.color); if (tc && lum(tc) > 0.6) continue;       // bỏ bảng chữ sáng
      if (el.parentElement && el.parentElement.closest('.ui-card')) continue;
      if (el.closest('[class*="l2d"],[class*="label"],[class*="css2d"],#labels,#lblLayer')) continue;
      if (flexKid) {
        var t = r.top <= 2, b = r.bottom >= H - 2, l = r.left <= 2, rr = r.right >= W - 2;
        if (!(t || b || l || rr)) continue;                             // chỉ cột/khung sát mép
        el.dataset.uiOrig = el.getAttribute('style') || '';
        el.classList.add('ui-card');
        if (t) el.style.marginTop = GAP + 'px';
        if (b) el.style.marginBottom = GAP + 'px';
        if (l) el.style.marginLeft = GAP + 'px';
        if (rr) el.style.marginRight = GAP + 'px';
        if ((t && b) && /px$/.test(cs.height)) { el.style.height = 'auto'; el.style.alignSelf = 'stretch'; }
        if ((l && rr) && /px$/.test(cs.width) && r.width > W * 0.9) el.style.width = 'auto';
        el.style.boxSizing = 'border-box';
        continue;
      }
      el.classList.add('ui-card');
      inset(el, cs, r, W, H);
    }
  }

  // Tách bảng khỏi mép màn hình như mẫu (cách mép 12px)
  function inset(el, cs, r, W, H) {
    if (cs.position !== 'fixed' && el.offsetParent && el.offsetParent !== document.body) return;
    var t = r.top <= 2, b = r.bottom >= H - 2, l = r.left <= 2, rr = r.right >= W - 2;
    var T = px(cs.top), B = px(cs.bottom), L = px(cs.left), R = px(cs.right);
    el.dataset.uiOrig = el.getAttribute('style') || '';
    var s = el.style;
    if (t && b) { if (T !== null) s.top = (T + GAP) + 'px'; if (B !== null) s.bottom = (B + GAP) + 'px'; if (T === null || B === null) s.height = (r.height - 2 * GAP) + 'px'; if (T === null && B === null) s.marginTop = GAP + 'px'; }
    else if (t) { if (T !== null) s.top = (T + GAP) + 'px'; }
    else if (b) { if (B !== null) s.bottom = (B + GAP) + 'px'; else if (T !== null) s.top = (T - GAP) + 'px'; }
    if (l && rr) { if (L !== null) s.left = (L + GAP) + 'px'; if (R !== null) s.right = (R + GAP) + 'px'; if (L === null || R === null) s.width = (r.width - 2 * GAP) + 'px'; }
    else if (l) { if (L !== null) s.left = (L + GAP) + 'px'; }
    else if (rr) { if (R !== null) s.right = (R + GAP) + 'px'; else if (L !== null) s.left = (L - GAP) + 'px'; }
    s.boxSizing = 'border-box';
  }

  function recheck() {
    var W = innerWidth, H = innerHeight;
    document.querySelectorAll('.ui-card').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width * r.height > W * H * 0.4) { el.classList.remove('ui-card'); el.classList.add('ui-clear'); if (el.dataset.uiOrig !== undefined) el.setAttribute('style', el.dataset.uiOrig); }
    });
  }
  function run() { try { scan(); recheck(); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  addEventListener('load', function () { run(); setTimeout(run, 600); setTimeout(run, 2000); });
})();
