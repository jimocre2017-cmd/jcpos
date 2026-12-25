/* 端末の登録ページ：管理者のGoogleログイン → 登録コードの発行・端末の停止・暗証番号の変更 */
(function () {
  'use strict';
  var CFG = window.JCPOS_CONFIG || {}, idToken = '';
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, text) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; return e; };
  function msg(t) { $('msg').textContent = t || ''; $('msg').hidden = !t; }
  function api() {
    if (/^https:\/\/script\.google\.com\//.test(CFG.API_URL || '')) return CFG.API_URL;
    try { var u = JSON.parse(localStorage.getItem('jc_cfg')).api; if (/^https:\/\/script\.google\.com\//.test(u)) return u; } catch (e) {}
    return '';
  }
  function call(action, params) {
    if (!api()) return Promise.reject(new Error('POSの接続先が設定されていません（config.js）'));
    return fetch(api(), { method: 'POST', body: JSON.stringify({ admin: action, idToken: idToken, params: params || {} }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.ok) return j.data;
        if (/^AUTH/.test(j.error)) { idToken = ''; $('app').hidden = true; $('login').hidden = false; }
        throw new Error(String(j.error).replace(/^AUTH: /, ''));
      });
  }
  function run(btn, action, params, done) {
    msg('処理しています…'); if (btn) btn.disabled = true;
    return call(action, params).then(function (d) { msg(''); if (btn) btn.disabled = false; done(d); }, function (e) { if (btn) btn.disabled = false; msg(e.message === 'Failed to fetch' ? '通信できませんでした。電波を確認してください' : e.message); });
  }
  function dt(ms) { return new Date(ms).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function item(title, sub, label, fn) {
    var row = el('div'), left = el('div'), b = el('button', label);
    row.className = 'item'; b.className = 'danger'; b.onclick = function () { fn(b); };
    left.appendChild(el('strong', title));
    if (sub) { var s = el('div', sub); s.className = 'sub'; left.appendChild(s); }
    row.appendChild(left); row.appendChild(b); return row;
  }
  function render(s) {
    $('login').hidden = true; $('app').hidden = false;
    $('legacy').hidden = !s.legacyUntil; $('legacyUntil').textContent = s.legacyUntil ? dt(s.legacyUntil) : '';
    $('stopLegacy').hidden = !s.owner;
    $('weak').hidden = !s.pinWeak; $('pinSec').hidden = !s.owner; $('adminSec').hidden = !s.owner;
    var d = $('devices'); d.textContent = '';
    if (!s.devices.length) d.appendChild(el('p', 'まだありません'));
    s.devices.forEach(function (x) {
      d.appendChild(item(x.name, (x.expired ? '期限切れ・' : '') + '登録 ' + dt(x.created) + '（' + x.by + '）・最近使った日 ' + new Date(x.used).toLocaleDateString('ja-JP'), '停止', function (b) {
        if (confirm('「' + x.name + '」を止めますか？\nその端末ではPOSが使えなくなります。')) run(b, 'revokeDevice', { id: x.id }, function (n) { render(n); msg('「' + x.name + '」を止めました'); });
      }));
    });
    var a = $('admins'); a.textContent = '';
    s.admins.forEach(function (m) { a.appendChild(item(m, '', '解除', function (b) { if (confirm(m + ' を解除しますか？')) run(b, 'removeAdmin', { email: m }, render); })); });
  }
  $('issue').onclick = function () {
    run(this, 'issueCode', { name: $('devName').value }, function (r) {
      $('codeBox').hidden = false; $('code').textContent = r.code;
      $('codeInfo').textContent = '「' + r.name + '」用。10分間・1回だけ使えます';
      $('qr').textContent = '';
      var q = qrcode(0, 'M'), im = el('img');
      q.addData(location.origin + location.pathname.replace(/[^/]*$/, '') + 'index.html#pair=' + r.code); q.make();
      im.src = q.createDataURL(6, 12); im.alt = '登録用のQR'; $('qr').appendChild(im);
      $('devName').value = '';
    });
  };
  $('stopLegacy').onclick = function () { if (confirm('登録していない端末は、すぐにPOSが使えなくなります。店の端末の登録は終わりましたか？')) run(this, 'stopLegacy', {}, function (s) { render(s); msg('以前の設定を止めました'); }); };
  $('setPin').onclick = function () {
    if ($('pin').value !== $('pin2').value) { msg('2つの番号が違います'); return; }
    run(this, 'setChefPin', { pin: $('pin').value }, function (s) { $('pin').value = $('pin2').value = ''; render(s); msg('暗証番号を変更しました'); });
  };
  $('addAdmin').onclick = function () { run(this, 'addAdmin', { email: $('adminMail').value }, function (s) { $('adminMail').value = ''; render(s); }); };
  // 表示を開いたままにした時のため、画面に戻ったら端末の一覧を取り直す
  document.addEventListener('visibilitychange', function () { if (!document.hidden && idToken) call('state').then(render, function (e) { msg(e.message); }); });
  function startGoogle() {
    google.accounts.id.initialize({ client_id: CFG.GOOGLE_CLIENT_ID, callback: function (r) { idToken = r.credential; run(null, 'state', {}, render); } });
    google.accounts.id.renderButton($('gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'ja' });
  }
  window.addEventListener('load', function () { if (window.google && google.accounts) startGoogle(); else msg('Googleのログイン画面を読み込めませんでした。開き直してください'); });
})();
