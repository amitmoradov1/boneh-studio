/* פרטי קשר ואנליטיקה. זה המקום היחיד בקוד לעדכן מספר, מייל, וקוד GoatCounter.
   אותן כתובות כתובות גם ישירות ב־HTML, כדי שהקישורים יעבדו לפני ש־JavaScript רץ.
   אם משנים כאן מספר או מייל, צריך לעדכן גם את הקישורים ב־HTML. */
window.SITE = {
  phone: '972502126454',
  email: 'moamit21221@gmail.com',
  waMessage: 'היי, אשמח לשמוע עוד פרטים לגבי השירותים שלך בבניית האתר לעסק',
  mailSubject: 'הצעת מחיר לאתר',
  formKey: '14310df3-c30e-46bc-870c-9acf517d356c',

  /* עמית: הדביקו כאן את קוד האתר מ־GoatCounter (החלק שלפני .goatcounter.com).
     לדוגמה click-studio-il  →  https://click-studio-il.goatcounter.com
     השאירו את PASTE_GOATCOUNTER_CODE כל עוד אין חשבון. האנליטיקה לא תיטען. */
  goatcounter: 'PASTE_GOATCOUNTER_CODE'
};

(function () {
  var SITE = window.SITE;
  var waHref = 'https://wa.me/' + SITE.phone + '?text=' + encodeURIComponent(SITE.waMessage);
  var mailHref = 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(SITE.mailSubject);
  var telHref = 'tel:+' + SITE.phone;

  document.querySelectorAll('a.js-wa, a.wa-fab, a.nav-wa, a.nav-wa-icon, a#wa-btn').forEach(function (a) {
    a.href = waHref;
  });
  var mail = document.getElementById('mail-btn');
  if (mail) mail.href = mailHref;
  document.querySelectorAll('a.nav-phone, a.nav-phone-link').forEach(function (a) {
    a.href = telHref;
  });

  var code = (SITE.goatcounter || '').trim();
  var enabled = /^[A-Za-z0-9][A-Za-z0-9-]{0,60}$/.test(code) && code !== 'PASTE_GOATCOUNTER_CODE';
  var queue = [];

  window.trackLead = function (name) {
    if (!enabled || !name) return;
    var payload = { path: name, title: name, event: true };
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count(payload);
    } else {
      queue.push(payload);
    }
  };

  function flush() {
    if (!window.goatcounter || typeof window.goatcounter.count !== 'function') return;
    var pending = queue.splice(0);
    pending.forEach(function (payload) { window.goatcounter.count(payload); });
  }

  if (enabled) {
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://gc.zgo.at/count.js';
    script.dataset.goatcounter = 'https://' + code + '.goatcounter.com/count';
    script.addEventListener('load', flush);
    document.head.appendChild(script);
  }

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('https://wa.me/') === 0 || href.indexOf('http://wa.me/') === 0) window.trackLead('lead-whatsapp');
    else if (href.indexOf('tel:') === 0) window.trackLead('lead-phone');
    else if (href.indexOf('mailto:') === 0) window.trackLead('lead-email');
  });
})();
