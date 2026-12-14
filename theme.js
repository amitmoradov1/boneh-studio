/* כפתור מעבר בין עיצוב כהה לבהיר. ההעדפה נשמרת רק בדפדפן של הגולש (localStorage). */
(function () {
  var KEY = 'theme';
  var html = document.documentElement;
  var nav = document.querySelector('nav');
  if (!nav) return;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'theme-btn';
  btn.innerHTML =
    '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>' +
    '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function sync() {
    var light = html.classList.contains('light');
    btn.setAttribute('aria-label', light ? 'מעבר לעיצוב כהה' : 'מעבר לעיצוב בהיר');
    btn.title = btn.getAttribute('aria-label');
    btn.setAttribute('aria-pressed', light ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#ffffff' : '#090e1f');
  }

  btn.addEventListener('click', function () {
    var light = html.classList.toggle('light');
    try { localStorage.setItem(KEY, light ? 'light' : 'dark'); } catch (e) {}
    sync();
  });

  // הכפתור יושב מיד אחרי הלוגו, כך שהוא נראה גם במובייל
  var logo = nav.querySelector('.logo');
  nav.insertBefore(btn, logo ? logo.nextSibling : nav.firstChild);
  sync();
})();
