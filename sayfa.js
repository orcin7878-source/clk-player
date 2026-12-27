'use strict';
// Firebase'in herkese açık proje bilgisi; gizli değildir, yetkiyi sunucu kuralları verir.
const KEY = 'AIzaSyCFTzWM5CA69wAkOasTpUbOYBSDJpemhi0', PROJE = 'clk-player';
const $ = id => document.getElementById(id);
const HASH = /^#(\d{6})?(?:-(tr|de))?$/.exec(location.hash) || [];
const DE = (HASH[2] || ((navigator.language || '').toLowerCase().startsWith('de') ? 'de' : 'tr')) === 'de';
const T = DE ? {
  tCode: 'Code auf deinem TV', g1: 'TV verbinden', g2: 'Melde dich mit deinem CLK-Konto an, der Rest passiert von selbst.', n1: 'Konto erstellen', n2: 'Dein TV wird gleich mitverbunden.',
  mail: 'E-Mail', pass: 'Passwort', pass6: 'Passwort (mind. 6 Zeichen)', go: 'Verbinden', goN: 'Erstellen und verbinden', wait: 'Einen Moment …', tvWait: 'Warte auf deinen TV …', q: 'Noch kein Konto?', sw: 'Erstellen', qN: 'Schon ein Konto?', swN: 'Anmelden',
  forgot: 'Passwort vergessen', app: 'In der App öffnen', foot: 'Nur dein TV kann dein Passwort öffnen', show: 'Passwort anzeigen', ok1: 'Viel Spaß!', ok2: 'Der TV ist verbunden.\nDu kannst diese Seite schließen.', again: 'Weiteren TV verbinden',
  eCode: 'Gib den 6-stelligen Code von deinem TV ein.', eMail: 'Gib deine E-Mail-Adresse ein.', ePass: 'Gib dein Passwort ein.', e6: 'Das Passwort braucht mindestens 6 Zeichen.', eOld: 'Dieser Code gilt nicht mehr. Hol dir am TV einen neuen Code.', eLogin: 'E-Mail oder Passwort ist falsch.', eExists: 'Für diese E-Mail gibt es schon ein Konto. Melde dich an.', eMany: 'Zu viele Versuche. Warte ein paar Minuten.', eBlocked: 'Dieses Konto ist gesperrt.', eNet: 'Keine Verbindung. Prüfe dein Internet.', eAny: 'Das hat nicht geklappt. Versuch es noch einmal.', eTv: 'Dein TV antwortet nicht. Lass die Code-Seite am TV offen und hol dir einen neuen Code.', eLong: 'Dieses Passwort ist zu lang für die TV-Verbindung. Melde dich direkt am TV an.', mSent: 'Wenn es ein Konto gibt, ist die Mail unterwegs. Schau auch im Spam-Ordner nach.', made: 'Dein Konto ist erstellt, aber der TV ist noch nicht verbunden. '
} : {
  tCode: "TV'deki kod", g1: 'Televizyonu bağla', g2: 'CLK hesabınla giriş yap, gerisi kendiliğinden olur.', n1: 'Hesabını oluştur', n2: 'Televizyon da aynı anda bağlanır.',
  mail: 'E-posta', pass: 'Şifre', pass6: 'Şifre (en az 6 karakter)', go: 'Bağla', goN: 'Oluştur ve bağla', wait: 'Bekle…', tvWait: 'Televizyon bekleniyor…', q: 'Hesabın yok mu?', sw: 'Oluştur', qN: 'Hesabın var mı?', swN: 'Giriş yap',
  forgot: 'Şifremi unuttum', app: 'Uygulamada aç', foot: 'Şifren kilitlenerek gönderilir', show: 'Şifreyi göster', ok1: 'İyi seyirler!', ok2: 'Televizyon bağlandı.\nBu sayfayı kapatabilirsin.', again: 'Başka televizyon bağla',
  eCode: "TV'deki 6 haneli kodu yaz.", eMail: 'E-posta adresini yaz.', ePass: 'Şifreni yaz.', e6: 'Şifre en az 6 karakter olmalı.', eOld: "Bu kod artık geçerli değil. TV'de yeni kod al.", eLogin: 'E-posta veya şifre yanlış.', eExists: 'Bu e-postayla zaten bir hesap var. Giriş yap.', eMany: 'Çok fazla deneme oldu. Birkaç dakika bekle.', eBlocked: 'Bu hesap kapatılmış.', eNet: 'Bağlantı yok. İnternetini kontrol et.', eAny: 'Olmadı, tekrar dene.', eTv: "Televizyon cevap vermedi. Kod ekranını açık tut ve yeni kod al.", eLong: "Bu şifre TV'ye göndermek için çok uzun. Doğrudan TV'de giriş yap.", mSent: 'Bu adresle bir hesap varsa mail yola çıktı. Spam klasörüne de bak.', made: 'Hesabın açıldı ama televizyon henüz bağlanmadı. '
};
class Hata extends Error {}
const API = 'https://identitytoolkit.googleapis.com/v1/accounts:', DOC = `https://firestore.googleapis.com/v1/projects/${PROJE}/databases/(default)/documents/pairs/`;
let yeni = false, mesgul = false;

async function iste(url, opt) {
  let r;
  try { r = await fetch(url, { cache: 'no-store', referrerPolicy: 'no-referrer', ...opt }); } catch { throw new Hata(T.eNet); }
  return { s: r.status, j: await r.json().catch(() => ({})) };
}
async function hesap(islem, govde, dil) {
  const { s, j } = await iste(API + islem + '?key=' + KEY, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(dil ? { 'X-Firebase-Locale': DE ? 'de' : 'tr' } : {}) }, body: JSON.stringify(govde) });
  if (s === 200) return j;
  const e = String(j.error && j.error.message || '');
  if (/EMAIL_EXISTS/.test(e)) throw new Hata(T.eExists);
  if (/INVALID_EMAIL|MISSING_EMAIL/.test(e)) throw new Hata(T.eMail);
  if (/WEAK_PASSWORD/.test(e)) throw new Hata(T.e6);
  if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|MISSING_PASSWORD/.test(e)) throw new Hata(T.eLogin);
  if (/TOO_MANY/.test(e)) throw new Hata(T.eMany);
  if (/USER_DISABLED/.test(e)) throw new Hata(T.eBlocked);
  throw new Hata(T.eAny);
}
/** TV'nin açık anahtarı; kod yoksa, kullanıldıysa ya da 5 dakikayı geçtiyse hata */
async function anahtar(kod) {
  const { s, j } = await iste(DOC + kod);
  if (s !== 200 && s !== 404) throw new Hata(T.eAny);
  const f = j.fields || {}, pub = f.pub && f.pub.stringValue, zaman = f.created && Date.parse(f.created.timestampValue);
  if (s === 404 || !pub || f.enc && f.enc.stringValue || Date.now() - zaman > 6 * 60000) throw new Hata(T.eOld);
  return pub;
}
async function kilitle(pub, mail, sifre) {
  const k = await crypto.subtle.importKey('spki', Uint8Array.from(atob(pub), c => c.charCodeAt(0)), { name: 'RSA-OAEP', hash: 'SHA-1' }, false, ['encrypt']);
  const veri = new TextEncoder().encode(mail + '\n' + sifre);
  if (veri.length > 214) throw new Hata(T.eLong);
  return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, k, veri))));
}
const bekle = ms => new Promise(r => setTimeout(r, ms));
/** TV bilgiyi alınca kaydı siler; kayıt gidince TV gerçekten almış demektir */
async function tvAldi(kod) {
  for (let i = 0; i < 20; i++) {
    await bekle(1500);
    try { if ((await iste(DOC + kod)).s === 404) return true; } catch { /* bağlantı kısa süre koptu, yeniden sor */ }
  }
  return false;
}
function yaz(t, iyi) { $('msg').textContent = t; $('msg').className = iyi ? 'iyi' : ''; }
function ciz() {
  document.documentElement.lang = DE ? 'de' : 'tr';
  for (const k of ['tCode', 'forgot', 'app', 'again', 'foot']) $(k).textContent = T[k];
  $('h').textContent = yeni ? T.n1 : T.g1; $('p').textContent = yeni ? T.n2 : T.g2;
  $('mail').placeholder = T.mail; $('mail').setAttribute('aria-label', T.mail);
  $('pass').placeholder = yeni ? T.pass6 : T.pass; $('pass').setAttribute('aria-label', T.pass); $('pass').autocomplete = yeni ? 'new-password' : 'current-password';
  $('go').textContent = yeni ? T.goN : T.go; $('q').textContent = yeni ? T.qN : T.q; $('sw').textContent = yeni ? T.swN : T.sw;
  $('forgot').hidden = yeni; $('eye').setAttribute('aria-label', T.show);
  $('app').hidden = !/Android/i.test(navigator.userAgent) || yeni || !HASH[1];
  if (HASH[1]) $('app').href = `intent://pair?code=${HASH[1]}#Intent;scheme=clkplayer;package=com.orcin.m3u8player;end`;
}
/** Bağlandı: ışık alttan iki yana koşar, tepede buluşur, ekran açılır */
function kutla() {
  $('h').textContent = T.ok1; $('p').textContent = T.ok2; $('m').className = 'done'; scrollTo(0, 0);
  const k = $('isik'), w = k.clientWidth - 100, h = k.clientHeight - 100, r = parseFloat(getComputedStyle(k).borderTopLeftRadius), o = w / 2;
  k.setAttribute('viewBox', `-50 -50 ${w + 100} ${h + 100}`);
  const sag = `M${o - 2} ${h}H${w - r}A${r} ${r} 0 0 0 ${w} ${h - r}V${r}A${r} ${r} 0 0 0 ${w - r} 0H${o - 2}`, sol = `M${o + 2} ${h}H${r}A${r} ${r} 0 0 1 0 ${h - r}V${r}A${r} ${r} 0 0 1 ${r} 0H${o + 2}`;
  k.querySelectorAll('path').forEach((p, i) => p.setAttribute('d', i % 2 ? sol : sag));
  $('toz').querySelectorAll('i').forEach((t, i) => { for (const [a, b] of [['--x', (i * 37 + 11) % 100 + '%'], ['--g', (i * 53 % 17) / 17 * 2.6 + 1.5 + 's'], ['--s', (i * 29 % 7) / 7 * 2 + 3.2 + 's'], ['--b', 2 + i % 3 + 'px'], ['--k', (i % 2 ? 1 : -1) * (6 + i * 7 % 20) + 'px']]) t.style.setProperty(a, b); });
}
async function bagla() {
  if (mesgul) return;
  const kod = $('code').value.replace(/\D/g, ''), mail = $('mail').value.trim(), sifre = $('pass').value;
  yaz('');
  if (kod.length !== 6) { yaz(T.eCode); $('code').focus(); return; }
  if (!/^\S+@\S+\.\S+$/.test(mail)) { yaz(T.eMail); $('mail').focus(); return; }
  if (!sifre) { yaz(T.ePass); $('pass').focus(); return; }
  if (yeni && sifre.length < 6) { yaz(T.e6); $('pass').focus(); return; }
  mesgul = true; $('go').disabled = true; $('go').textContent = T.wait;
  let acildi = false;
  try {
    const pub = await anahtar(kod);                       // önce kod: geçersizse boşuna hesap açılmasın
    const kapali = await kilitle(pub, mail, sifre);
    const u = await hesap(yeni ? 'signUp' : 'signInWithPassword', { email: mail, password: sifre, returnSecureToken: true });
    acildi = yeni; yeni = false;
    const { s } = await iste(DOC + kod + '?updateMask.fieldPaths=enc&currentDocument.exists=true', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + u.idToken }, body: JSON.stringify({ fields: { enc: { stringValue: kapali } } }) });
    if (s !== 200) throw new Hata(T.eOld);
    $('go').textContent = T.tvWait;
    if (!await tvAldi(kod)) throw new Hata(T.eTv);
    $('pass').value = ''; document.activeElement && document.activeElement.blur();
    kutla();
    history.replaceState(null, '', location.pathname);
  } catch (e) {
    ciz(); yaz((acildi ? T.made : '') + (e instanceof Hata ? e.message : T.eAny));
  } finally { mesgul = false; $('go').disabled = false; if ($('m').className !== 'done') $('go').textContent = yeni ? T.goN : T.go; }
}
$('f').addEventListener('submit', e => { e.preventDefault(); bagla(); });
$('code').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); if (e.target.value.length === 6) $('mail').focus(); });
$('eye').addEventListener('click', () => { const a = $('pass').type === 'password'; $('pass').type = a ? 'text' : 'password'; $('eye').className = a ? 'open' : ''; });
$('sw').addEventListener('click', () => { if (mesgul) return; yeni = !yeni; yaz(''); ciz(); });
$('forgot').addEventListener('click', async () => {
  if (mesgul) return;
  const mail = $('mail').value.trim();
  if (!/^\S+@\S+\.\S+$/.test(mail)) { yaz(T.eMail); $('mail').focus(); return; }
  mesgul = true;
  try { await hesap('sendOobCode', { requestType: 'PASSWORD_RESET', email: mail }, true); yaz(T.mSent, true); }
  catch (e) { e.message === T.eLogin ? yaz(T.mSent, true) : yaz(e.message); }
  finally { mesgul = false; }
});
$('again').addEventListener('click', () => { $('m').className = ''; $('code').value = ''; HASH[1] = ''; ciz(); $('code').focus(); });
addEventListener('hashchange', () => location.reload());
if (window.top !== window.self) document.body.textContent = ''; else { if (HASH[1]) $('code').value = HASH[1]; ciz(); }
