// FOYTRAL e-posta doğrulama dönüş sayfası (3.91.1).
// Supabase doğrulama bağlantısı buraya #access_token=… ya da #error=… ile döner.
// Güvenlik: adres çubuğundaki belirteçler HEMEN silinir; hiçbir yere gönderilmez, saklanmaz, loglanmaz.
(function () {
  var raw = (window.location.hash || '').replace(/^#/, '');
  var query = (window.location.search || '').replace(/^\?/, '');
  try { history.replaceState(null, '', window.location.pathname); } catch (e) { /* eski tarayıcı */ }

  var p = {};
  (raw + '&' + query).split('&').forEach(function (pair) {
    var i = pair.indexOf('=');
    if (i <= 0) return;
    var k = pair.slice(0, i);
    if (k === 'access_token' || k === 'refresh_token' || k === 'code') { p[k] = true; return; } // değeri tutma
    try { p[k] = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' ')); } catch (e) { p[k] = ''; }
  });
  raw = ''; query = '';

  var msg = document.getElementById('dogrula-mesaj');
  var tip = document.getElementById('dogrula-ipucu');
  var open = document.getElementById('dogrula-ac');
  var title = document.getElementById('dogrula-baslik');
  function show(t, m, hint, href) {
    title.textContent = t;
    msg.textContent = m;
    if (hint) { tip.textContent = hint; tip.hidden = false; }
    open.href = href || 'foytral://auth';
    open.hidden = false;
  }

  var code = (p.error_code || '').toLowerCase();
  if (p.error || code) {
    if (code === 'otp_expired' || /expired|invalid/i.test(p.error_description || '')) {
      show('Bağlantı geçersiz', 'Bu bağlantının süresi dolmuş ya da daha önce kullanılmış.',
        'Hesabın zaten doğrulandıysa uygulamadan e-posta ve şifrenle giriş yapabilirsin. Doğrulanmadıysa uygulamada giriş yapmayı dene; “Doğrulama bağlantısını tekrar gönder” düğmesi çıkar.');
    } else {
      show('Doğrulama tamamlanamadı', 'Bağlantı açılırken bir sorun oluştu.', 'Uygulamadan yeni doğrulama bağlantısı isteyebilirsin.');
    }
  } else if (p.access_token || p.code || p.type === 'signup' || p.type === 'email_change') {
    show('E-postan doğrulandı', 'Hesabın hazır. Şimdi FOYTRAL uygulamasını açıp e-posta ve şifrenle giriş yapabilirsin.', '', 'foytral://auth?verified=1');
  } else {
    show('E-posta doğrulama', 'Bu sayfa e-postadaki doğrulama bağlantısından sonra açılır.', 'FOYTRAL uygulamasını açıp giriş yapabilirsin.');
  }
})();
