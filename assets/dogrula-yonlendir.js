// 3.91.1: Supabase doğrulama/hata dönüşü ana sayfaya gelirse (eski uygulama sürümleri) doğrulama sayfasına aktar.
(function () {
  var h = window.location.hash || '';
  if (/(^|[#&])(access_token|error_code|error)=/.test(h)) window.location.replace('/dogrula/' + h);
})();
