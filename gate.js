/* Course gate: a topic opens after its first class ends (17.00, Asia/Bangkok).
   The teacher's password opens every topic on this device.
   Note: this is a classroom lock in the browser, not real security. */
(function () {
  var OPEN = { 1: '2026-11-17', 2: '2026-12-01', 3: '2026-12-08', 4: '2026-12-15', 5: '2026-12-15', 6: '2026-12-22',
               7: '2027-01-19', 8: '2027-01-26', 9: '2027-02-02', 10: '2027-02-09', 11: '2027-02-16' };
  var HASH = '5ce5d2457c7022f0e77542988c091c7cd7082ca016b4a9cdf1656a00914d4e2c';
  var KEY = 'utk1253205-teacher';
  function bkk() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var v = {}; p.forEach(function (x) { v[x.type] = x.value; });
    return v.year + '-' + v.month + '-' + v.day + 'T' + v.hour + ':' + v.minute;
  }
  function teacher() { try { return localStorage.getItem(KEY) === HASH; } catch (e) { return false; } }
  function isOpen(n) { return teacher() || bkk() >= OPEN[n] + 'T17:00'; }
  function thaiDate(iso) {
    var m = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    var d = iso.split('-'); return (+d[2]) + ' ' + m[+d[1] - 1] + ' ' + String(+d[0] + 543).slice(2);
  }
  async function check(pw) {
    var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
    return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, '0'); }).join('') === HASH;
  }
  async function unlock(pw) {
    if (!(await check(pw))) return false;
    try { localStorage.setItem(KEY, HASH); } catch (e) {}
    return true;
  }
  function lockOut() { try { localStorage.removeItem(KEY); } catch (e) {} }
  window.UTKGate = { OPEN: OPEN, isOpen: isOpen, teacher: teacher, unlock: unlock, lockOut: lockOut, thaiDate: thaiDate };

  // On a deck page: cover the deck until it opens
  var m = location.pathname.match(/Topic_(\d\d)\//);
  if (!m) return;
  var n = +m[1];
  if (isOpen(n)) {
    var hs = document.createElement('style');
    hs.textContent = '#utkhome{position:fixed;left:12px;top:12px;z-index:2147483000;display:inline-flex;align-items:center;gap:6px;' +
      'height:36px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.92);color:#14201e;border:1.5px solid #14201e;' +
      'font:600 14px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.12);opacity:.55;transition:opacity .15s}' +
      '#utkhome:hover,#utkhome:focus-visible{opacity:1;outline:none}@media print{#utkhome{display:none}}';
    document.head.appendChild(hs);
    var addHome = function () {
      var a = document.createElement('a'); a.id = 'utkhome'; a.href = '../index.html'; a.title = 'Back to all topics (H)';
      a.textContent = '\u2190 Home'; document.body.appendChild(a);
    };
    if (document.body) addHome(); else document.addEventListener('DOMContentLoaded', addHome);
    window.addEventListener('keydown', function (e) {
      var t = e.target && e.target.tagName;
      if ((e.key === 'h' || e.key === 'H') && !e.ctrlKey && !e.metaKey && !e.altKey && t !== 'INPUT' && t !== 'TEXTAREA') location.href = '../index.html';
    });
    return;
  }
  var st = document.createElement('style');
  st.textContent = 'body>*:not(#utkgate){display:none!important}' +
    '#utkgate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#0f7f74;color:#fff;font:16px/1.5 system-ui,sans-serif;padding:16px}' +
    '#utkgate .b{background:#fff;color:#14201e;border-radius:16px;padding:28px;max-width:420px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.25)}' +
    '#utkgate h1{font-size:22px;margin:0 0 6px}#utkgate p{margin:0 0 14px;color:#4b5563}' +
    '#utkgate input{width:100%;font-size:16px;padding:12px;border:1px solid #cfd8d6;border-radius:10px;margin-bottom:10px}' +
    '#utkgate button{min-height:44px;padding:0 18px;border:0;border-radius:10px;background:#14201e;color:#fff;font-size:15px;cursor:pointer}' +
    '#utkgate a{color:#0f7f74}#utkgate .err{color:#b42318;min-height:22px;font-size:14px}';
  document.head.appendChild(st);
  // keep the deck's keyboard shortcuts away from the password box
  window.addEventListener('keydown', function (e) {
    if (document.getElementById('utkgate')) e.stopImmediatePropagation();
  }, true);
  function show() {
    var g = document.createElement('div'); g.id = 'utkgate';
    g.innerHTML = '<form class="b"><h1>🔒 Topic ' + n + ' ยังไม่เปิด</h1>' +
      '<p>เนื้อหานี้จะเปิดหลังเลิกเรียนวันที่ ' + thaiDate(OPEN[n]) + ' เวลา 17.00 น.</p>' +
      '<input type="password" autocomplete="current-password" placeholder="รหัสอาจารย์" aria-label="รหัสอาจารย์">' +
      '<div class="err" role="alert"></div><button type="submit">ปลดล็อก</button> &nbsp; <a href="../index.html">กลับหน้าหลัก</a></form>';
    document.body.appendChild(g);
    var f = g.querySelector('form'), i = g.querySelector('input'), er = g.querySelector('.err');
    i.focus();
    f.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (await unlock(i.value)) { location.reload(); } else { er.textContent = 'รหัสไม่ถูกต้อง'; i.select(); }
    });
  }
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
