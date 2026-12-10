// FOYTRAL web kontrolleri: node build.mjs && node check.mjs
import fs from 'node:fs';
import path from 'node:path';
const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const dist = path.join(root, 'dist');
let fail = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fail++; };
const files = [];
(function walk(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p) : files.push(p); } })(dist);

const htmls = files.filter((f) => f.endsWith('.html'));
ok(htmls.length === 11, `11 HTML sayfası var (${htmls.length})`);
ok(fs.existsSync(path.join(dist, 'robots.txt')), 'robots.txt var');
ok(fs.existsSync(path.join(dist, 'sitemap.xml')), 'sitemap.xml var');
ok(fs.existsSync(path.join(dist, 'CNAME')), 'CNAME var');
ok(fs.existsSync(path.join(dist, '.nojekyll')), '.nojekyll var');
const verPath = path.join(dist, 'app-version.json');
ok(fs.existsSync(verPath), 'app-version.json var');
if (fs.existsSync(verPath)) {
  const verJson = JSON.parse(fs.readFileSync(verPath, 'utf8'));
  ok(Boolean(verJson?.android?.latestVersion) && !/__/.test(String(verJson.android.latestVersion)), 'app-version.json: latestVersion dolu');
  ok(Number(verJson?.android?.latestVersionCode) >= 40000, 'app-version.json: latestVersionCode >= 40000');
}

for (const f of htmls) {
  const rel = path.relative(dist, f);
  const s = fs.readFileSync(f, 'utf8');
  ok(!/__[A-Z][A-Z0-9_]+__/.test(s), `${rel}: yer tutucu kalmadı`);
  ok(s.includes('assets/site.css') && !/<style[\s>]/i.test(s), `${rel}: yalnız ortak CSS`);
  ok(/<meta name="viewport"/.test(s) && /<html lang="tr">/.test(s), `${rel}: viewport + lang`);
  ok(s.includes('foytral@gmail.com'), `${rel}: foytral@gmail.com mevcut`);
  ok(!/oguzbalci03/i.test(s), `${rel}: eski e-posta/iz yok`);
  for (const m of s.matchAll(/(?:href|src)="([^"#:?]+)(?:#[^"]*)?(?:\?[^"]*)?"/g)) {
    const raw = m[1];
    const target = raw.startsWith('/')
      ? path.normalize(path.join(dist, raw === '/' ? 'index.html' : raw.slice(1)))
      : path.normalize(path.join(path.dirname(f), raw));
    ok(fs.existsSync(target), `${rel}: bağlantı ${raw}`);
  }
}

const css = fs.readFileSync(path.join(dist, 'assets/site.css'), 'utf8');
for (const c of ['#060709', '#0E1013', '#16191E', '#252A33', '#D2FF00', '#F5F7FA', '#9CA3AF']) ok(css.toUpperCase().includes(c), `palet ${c}`);

const textFiles = files.filter((f) => /\.(html|css|xml|txt|js)$/.test(f));
const allText = textFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const allLower = allText.toLowerCase();
for (const bad of ['#ff3b4e', '#ff334d', '#f97316', '#fb923c', '#f59e0b', '#ffa500', 'orange']) ok(!allLower.includes(bad), `yasak renk yok: ${bad}`);
ok(!/oguzbalci03/i.test(allText), 'dist genelinde oguzbalci03 izi yok');
ok(!/reklamsız|reklam veya analitik sdk|rotanı çiz|haritada birkaç dokunuşla çiz|kep:\s*<\//i.test(allText), 'eski çelişkili iddialar ve boş KEP yok');

const del = fs.readFileSync(path.join(dist, 'public-legal/delete-account.html'), 'utf8');
ok(del.includes("DELETE_FUNCTION='foytral-delete-account-v2'"), 'hesap silme: foytral-delete-account-v2 bağlantısı');
ok(del.includes("SUPABASE_URL='https://") && del.includes("SUPABASE_KEY='sb_publishable_"), 'hesap silme: Supabase herkese açık istemci değerleri dolu');
ok(del.includes('shouldCreateUser:false'), 'hesap silme: yeni hesap açılmaz (shouldCreateUser:false)');
ok(del.includes("SUPABASE_URL+'/functions/v1/'+DELETE_FUNCTION"), 'hesap silme: fonksiyon adresi değişmedi');

const home = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
ok(!/\d[\d.,]*\s*\+?\s*(kullanıcı|indirme|yorum|puan|üye)/i.test(home) && !/★|yıldız/i.test(home), 'ana sayfa: uydurma sayı/yorum yok');
ok(/Google Play’de yakında/.test(home), 'ana sayfa: Google Play yakında alanı');
ok(home.includes('"@type": "Organization"') && home.includes('"@type": "SoftwareApplication"'), 'ana sayfa: JSON-LD yapılandırılmış veri');
for (const f of ['Spor haritası', 'Antrenör bulma', 'Topluluk', 'Canlı koşu', 'FOYTRAL Fit']) ok(home.includes(f), `ana sayfa özelliği: ${f}`);

const dog = fs.readFileSync(path.join(dist, 'dogrula/index.html'), 'utf8');
const dogJs = fs.readFileSync(path.join(dist, 'assets/dogrula.js'), 'utf8');
ok(dog.includes('noindex') && dog.includes('no-referrer'), 'doğrulama sayfası: noindex + no-referrer');
ok(dogJs.includes('history.replaceState') && !/fetch\(|XMLHttpRequest|localStorage|console\./.test(dogJs), 'doğrulama: belirteç adres çubuğundan silinir, hiçbir yere gönderilmez');
ok(home.includes('assets/dogrula-yonlendir.js'), 'ana sayfa: doğrulama dönüşü /dogrula/ sayfasına aktarılır');

const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
ok(robots.includes('Sitemap: https://foytral.com/sitemap.xml'), 'robots.txt sitemap satırı doğru');
ok(sitemap.includes('<loc>https://foytral.com/</loc>') && sitemap.includes('<loc>https://foytral.com/public-legal/privacy.html</loc>'), 'sitemap.xml sayfaları mevcut');

console.log(fail ? `\n${fail} kontrol BAŞARISIZ` : '\nTüm kontroller geçti');
process.exit(fail ? 1 : 0);
