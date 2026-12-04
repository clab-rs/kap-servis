/*
 * CodeLab widget za zakazivanje — dodaje se na BILO KOJI postojeći sajt jednim redom,
 * i preuzima izgled tog sajta (boja, fontovi, zaobljenje):
 *
 *   <script src="https://VAS-DOMEN/widget.js" defer
 *           data-color="#0021D0"            glavna boja sajta klijenta
 *           data-bg="#F9FBFA"               pozadina sajta klijenta
 *           data-font="Nobile"              font naslova (Google Fonts ime)
 *           data-ui-font="Helvetica, Arial, sans-serif"   font teksta i dugmadi
 *           data-radius="30"                zaobljenje dugmadi u px
 *           data-label="Zakažite termin"    tekst na dugmetu
 *           data-title="Zakažite dolazak majstora"        naslov prozora
 *           data-position="right"></script>
 */
(function () {
  if (window.__codelabWidget) return;
  window.__codelabWidget = true;

  var me = document.currentScript || document.querySelector('script[src*="widget.js"]');
  var base = new URL('.', me.src).href;
  var attr = function (n, d) { return me.getAttribute('data-' + n) || d; };

  // Sigurne vrednosti (samo boje u hex formatu, imena fontova, broj za zaobljenje)
  var hex = function (v, d) { v = String(v || '').replace('#', ''); return /^[0-9a-f]{6}$/i.test(v) ? v : d; };
  var fontName = function (v, d) { return /^[A-Za-z0-9 ,\-]{1,60}$/.test(v || '') ? v : d; };
  var c = hex(attr('color'), '1677d2');
  var bg = hex(attr('bg'), 'ffffff');
  var hf = fontName(attr('font'), '');
  var uf = fontName(attr('ui-font'), 'Helvetica, Arial, sans-serif');
  var r = Math.max(0, Math.min(40, parseInt(attr('radius', '12'), 10) || 0));
  var label = attr('label', 'Zakažite termin');
  var title = attr('title', label);
  var side = attr('position', 'right') === 'left' ? 'left' : 'right';

  if (hf) {
    var fl = document.createElement('link');
    fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(hf) + '&display=swap';
    document.head.appendChild(fl);
  }

  var C = '#' + c, BG = '#' + bg, UF = uf, HF = hf ? "'" + hf + "'," + uf : uf;
  var css =
    '.clw-btn{position:fixed;' + side + ':24px;bottom:24px;z-index:2147483000;display:inline-flex;align-items:center;gap:10px;' +
    'height:48px;padding:0 26px;border:.8px solid ' + BG + ';border-radius:' + r + 'px;background:' + C + ';color:' + BG + ';cursor:pointer;' +
    'font:400 16px/1 ' + UF + ';letter-spacing:.2px;box-shadow:0 6px 20px rgba(0,0,0,.16);transition:filter .15s,transform .15s;-webkit-tap-highlight-color:transparent}' +
    '.clw-btn:hover{filter:brightness(1.12);transform:translateY(-1px)}' +
    '.clw-btn svg{width:18px;height:18px;flex-shrink:0}' +
    '.clw-bg{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45)}' +
    '.clw-box{position:fixed;z-index:2147483002;top:50%;left:50%;width:min(1040px,94vw);height:min(840px,92vh);transform:translate(-50%,-48%);' +
    'display:flex;flex-direction:column;background:' + BG + ';border-radius:14px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.35);transition:transform .2s}' +
    '.clw-open .clw-box{transform:translate(-50%,-50%)}' +
    '.clw-head{flex-shrink:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px 14px 24px;border-bottom:1px solid ' + C + '22}' +
    '.clw-head h2{margin:0;font:400 24px/1.2 ' + HF + ';letter-spacing:-.24px;color:' + C + '}' +
    '.clw-x{flex-shrink:0;width:40px;height:40px;border-radius:50%;border:.8px solid ' + C + ';background:' + BG + ';color:' + C + ';cursor:pointer;font:300 24px/38px ' + UF + ';text-align:center;padding:0}' +
    '.clw-x:hover{background:' + C + ';color:' + BG + '}' +
    '.clw-box iframe{flex:1;width:100%;border:0;display:block;background:' + BG + '}' +
    '@media (max-width:640px){' +
    '.clw-btn{' + side + ':16px;bottom:16px;height:46px;padding:0 20px;font-size:15px}' +
    '.clw-box{top:auto;bottom:0;left:0;width:100%;height:94vh;height:94dvh;border-radius:16px 16px 0 0;transform:translateY(24px)}' +
    '.clw-open .clw-box{transform:none}.clw-head{padding:12px 12px 12px 18px}.clw-head h2{font-size:20px}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'clw-btn';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><span></span>';
  btn.querySelector('span').textContent = label;

  // Forma dobija istu temu preko adrese
  var q = 'embed=1&c=' + c + '&bg=' + bg + '&r=' + r + '&uf=' + encodeURIComponent(uf) + (hf ? '&hf=' + encodeURIComponent(hf) : '');

  var wrap = null;
  var lastFocus = null;

  function open() {
    if (wrap) return;
    lastFocus = document.activeElement;
    wrap = document.createElement('div');
    wrap.innerHTML = '<div class="clw-bg"></div><div class="clw-box" role="dialog" aria-modal="true">' +
      '<div class="clw-head"><h2></h2><button type="button" class="clw-x" aria-label="Zatvori">×</button></div>' +
      '<iframe src="' + base + 'zakazivanje.html?' + q + '"></iframe></div>';
    wrap.querySelector('h2').textContent = title;
    wrap.querySelector('iframe').title = title;
    wrap.querySelector('.clw-box').setAttribute('aria-label', title);
    document.body.appendChild(wrap);
    document.documentElement.style.overflow = 'hidden';
    void wrap.offsetWidth;
    wrap.classList.add('clw-open');
    wrap.querySelector('.clw-bg').onclick = close;
    wrap.querySelector('.clw-x').onclick = close;
    wrap.querySelector('.clw-x').focus();
  }

  function close() {
    if (!wrap) return;
    var w = wrap;
    wrap = null;
    document.documentElement.style.overflow = '';
    w.remove();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  btn.onclick = open;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('message', function (e) {
    if (e.origin === new URL(base).origin && e.data === 'codelab:close') close();
  });

  function mount() { document.body.appendChild(btn); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
