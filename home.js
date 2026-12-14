// פרטי הקשר מוגדרים ב־site.js. הקישורים עצמם כתובים גם ב־HTML.

// mobile menu: כפתור תפריט לנייד
const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
function setMenu(open){
  navLinks.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', open);
}
navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
navLinks.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  setMenu(false);
  if (chatPanel.classList.contains('open')) chatFab.click();   // Escape סוגר גם את הצ'אט
});

// nav scroll state
const nav = document.getElementById('nav');
const scrollBar = document.getElementById('scroll-bar');
addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 10);
  const max = document.documentElement.scrollHeight - innerHeight;
  scrollBar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, {passive:true});

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    e.target.classList.add('in'); io.unobserve(e.target);
    setTimeout(() => e.target.classList.add('done'), 1300);
  }
}), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// animated counters — הערך הסופי כתוב ב־HTML; האנימציה רק משפרת
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  const el = e.target;
  const target = +el.dataset.count;
  const suffix = el.dataset.suffix || '';
  const finalText = String(target) + suffix;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.classList.contains('a11y-motion');
  if (reduce) { el.textContent = finalText; return; }
  const t0 = performance.now();
  (function tick(t){
    const p = Math.min((t - t0) / 1200, 1);
    el.textContent = (p < 1 ? Math.round(target * (1 - Math.pow(1 - p, 3))) : target) + (p < 1 ? '' : suffix);
    if (p < 1) requestAnimationFrame(tick); else el.textContent = finalText;
  })(t0);
}), {threshold:.6});
document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

// hero: typed URL + self-building site
const urlEl = document.getElementById('typed-url');
const bodyEl = document.getElementById('browser-body');
function buildSite() {
  urlEl.textContent = '';
  bodyEl.innerHTML = '';
  const url = 'https://your-business.co.il';
  let i = 0;
  (function type(){
    if (i <= url.length) { urlEl.textContent = url.slice(0, i++); setTimeout(type, 55); }
    else assemble();
  })();
  function assemble(){
    const blocks = [
      '<div class="blk hero-blk" style="animation-delay:.1s"></div>',
      '<div class="blk text1" style="animation-delay:.35s"></div>',
      '<div class="blk text2" style="animation-delay:.5s"></div>',
      '<div class="blk-row"><div class="blk" style="animation-delay:.7s"></div><div class="blk" style="animation-delay:.85s"></div><div class="blk" style="animation-delay:1s"></div></div>',
      '<div class="blk cta-blk" style="animation-delay:1.25s"></div>'
    ];
    bodyEl.innerHTML = blocks.join('');
  }
}
buildSite();
document.getElementById('rebuild-btn').addEventListener('click', buildSite);

// hero canvas: subtle drifting grid dots
const cv = document.getElementById('grid-canvas'), cx = cv.getContext('2d');
let W, H, dots = [];
function resize(){
  W = cv.width = cv.offsetWidth * devicePixelRatio;
  H = cv.height = cv.offsetHeight * devicePixelRatio;
  dots = Array.from({length: 70}, () => ({
    x: Math.random()*W, y: Math.random()*H,
    r: (Math.random()*1.6+.6)*devicePixelRatio,
    vx: (Math.random()-.5)*.18*devicePixelRatio,
    vy: (Math.random()-.5)*.18*devicePixelRatio,
    c: Math.random() > .5 ? '116,222,128' : '96,165,250'
  }));
}
resize(); addEventListener('resize', resize);
(function draw(){
  cx.clearRect(0,0,W,H);
  for (const d of dots) {
    d.x += d.vx; d.y += d.vy;
    if (d.x < 0 || d.x > W) d.vx *= -1;
    if (d.y < 0 || d.y > H) d.vy *= -1;
    cx.beginPath(); cx.arc(d.x, d.y, d.r, 0, 7);
    cx.fillStyle = `rgba(${d.c},.55)`; cx.fill();
  }
  for (let i = 0; i < dots.length; i++) for (let j = i+1; j < dots.length; j++) {
    const a = dots[i], b = dots[j], dx = a.x-b.x, dy = a.y-b.y, dist = dx*dx+dy*dy;
    const max = (130*devicePixelRatio)**2;
    if (dist < max) {
      cx.strokeStyle = `rgba(120,160,220,${.12*(1-dist/max)})`;
      cx.lineWidth = devicePixelRatio*.5;
      cx.beginPath(); cx.moveTo(a.x,a.y); cx.lineTo(b.x,b.y); cx.stroke();
    }
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(draw);
})();

// ---------- price calculator ----------
const TYPE_META = {
  landing:  {label:'דף נחיתה',   base:3000,  freePages:1,  maxPages:3},
  business: {label:'אתר תדמית',  base:7700,  freePages:6,  maxPages:20},
  shop:     {label:'חנות אונליין', base:16000, freePages:8, maxPages:30}
};
const PAGE_NOTES = {
  landing:  '(כלול עמוד אחד · עמוד נוסף: ₪500)',
  business: '(מעבר ל־6 הראשונים: ₪500 לעמוד)',
  shop:     '(כלולים 8 עמודים · מעבר לכך: ₪500 לעמוד)'
};
const PAGE_PRICE = 500;   // כולל מע״מ
let curType = 'business';
let quoteSummary = '';

const seg = document.getElementById('type-seg');
const pages = document.getElementById('pages');
const pagesVal = document.getElementById('pages-val');
const extrasEl = document.getElementById('extras');
const maint = document.getElementById('maint');
const nis = n => '₪' + n.toLocaleString('he-IL');

seg.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  seg.querySelectorAll('button').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
  b.classList.add('on');
  b.setAttribute('aria-pressed', 'true');
  curType = b.dataset.type;
  const m = TYPE_META[curType];
  pages.max = m.maxPages;
  pages.value = m.freePages;
  calc();
});

pages.addEventListener('input', calc);
document.querySelectorAll('.extra input').forEach(ch =>
  ch.addEventListener('change', () => { ch.closest('.extra').classList.toggle('on', ch.checked); calc(); })
);

function calc(){
  const m = TYPE_META[curType];
  const pagesNote = document.getElementById('pages-note');
  if (pagesNote) pagesNote.textContent = PAGE_NOTES[curType];
  pagesVal.textContent = pages.value;
  pages.style.setProperty('--fill', ((pages.value - pages.min) / (pages.max - pages.min) * 100) + '%');

  const extraPages = Math.max(0, pages.value - m.freePages);
  const pagesCost = extraPages * PAGE_PRICE;

  let extrasCost = 0;
  const lines = [[`${m.label} (בסיס)`, m.base]];
  if (extraPages > 0) lines.push([`${extraPages} עמודים נוספים`, pagesCost]);
  extrasEl.querySelectorAll('input:checked').forEach(ch => {
    extrasCost += +ch.value;
    lines.push([ch.dataset.name, +ch.value]);
  });

  const total = m.base + pagesCost + extrasCost;
  const totalEl = document.getElementById('total');
  if (totalEl.textContent !== nis(total)) {
    totalEl.classList.remove('bump'); void totalEl.offsetWidth; totalEl.classList.add('bump');
  }
  totalEl.textContent = nis(total);
  document.getElementById('range-note').textContent =
    `טווח צפוי: ‎${nis(Math.round(total*.9/100)*100)}–${nis(Math.round(total*1.1/100)*100)}`;
  document.getElementById('quote-lines').innerHTML =
    lines.map(([n,v]) => `<div><span>${n}</span><span>${nis(v)}</span></div>`).join('');
  document.getElementById('monthly-line').style.display = maint.checked ? 'block' : 'none';

  const summary = lines.map(([n,v]) => `• ${n} — ${nis(v)}`).join('\n') +
    `\nסה״כ: ${nis(total)}` + (maint.checked ? '\n+ ליווי חודשי ₪99' : '');
  quoteSummary = summary;

}
calc();

// quote CTA scrolls to contact (the lead form carries the quote)

// ---------- lead form: נשלח למייל של העסק דרך Web3Forms (בלי שרת משלנו) ----------
const leadForm = document.getElementById('lead-form');
const leadStatus = document.getElementById('lead-status');
const leadSubmit = document.getElementById('lead-submit');

function setLeadStatus(text, kind){
  leadStatus.textContent = text;
  leadStatus.className = 'lead-status' + (kind ? ' ' + kind : '');
}

leadForm.addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData(leadForm);
  const name = (fd.get('name') || '').trim();
  const phone = (fd.get('phone') || '').trim();

  // ולידציה בסיסית: שם + טלפון עם לפחות 9 ספרות
  if (!name) { setLeadStatus('נא למלא שם', 'err'); leadForm.elements.name.focus(); return; }
  if (phone.replace(/\D/g, '').length < 9) { setLeadStatus('נא להזין מספר טלפון תקין', 'err'); leadForm.elements.phone.focus(); return; }
  if (fd.get('_honey')) return;   // מלכודת בוטים: שדה נסתר שרק בוט ימלא

  const payload = {
    access_key: SITE.formKey,
    subject: `פנייה חדשה מהאתר — ${name}`,
    from_name: 'אתר סטודיו בקליק',
    'שם': name,
    'טלפון / וואטסאפ': phone,
    'העסק והתחום': (fd.get('business') || '').trim() || '—',
    'במה לעזור': fd.getAll('interest').join(', ') || '—',
    'לוח זמנים': fd.get('timeline') || '—',
    'אתר קיים': (fd.get('link') || '').trim() || '—',
    'אישור דיוור': fd.get('consent') ? 'כן' : 'לא',
    'הערכה מהמחשבון': quoteSummary
  };

  const waLead = intro => `https://wa.me/${SITE.phone}?text=` + encodeURIComponent([intro,
    `שם: ${name}`, `טלפון: ${phone}`, `העסק: ${payload['העסק והתחום']}`,
    `במה לעזור: ${payload['במה לעזור']}`, `לוח זמנים: ${payload['לוח זמנים']}`,
    `אתר קיים: ${payload['אתר קיים']}`, `אישור דיוור: ${payload['אישור דיוור']}`,
    quoteSummary ? `הערכה מהמחשבון: ${quoteSummary}` : ''].filter(Boolean).join('\n'));

  const addWaLink = (href, text) => {
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = text; a.style.color = 'inherit';
    leadStatus.appendChild(a);
  };

  leadSubmit.disabled = true;
  setLeadStatus('שולחים…');
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error(data.message || 'send failed');
    leadForm.reset();
    setLeadStatus('תודה! קיבלנו את הפרטים ונחזור אליכם.', 'ok');
    if (window.trackLead) window.trackLead('lead-form');
  } catch (err) {
    // לא מדווחים הצלחה כשהשליחה נכשלה; מציעים לשלוח את אותם פרטים בוואטסאפ
    setLeadStatus('השליחה לא הצליחה. ', 'err');
    addWaLink(waLead('היי, מילאתי את הטופס באתר והשליחה לא הצליחה. אלה הפרטים שלי:'), 'לחצו כאן כדי לשלוח את הפרטים בוואטסאפ');
  } finally {
    leadSubmit.disabled = false;
  }
});

// ---------- chatbot: closed knowledge base, runs 100% in-browser ----------
const KB = [
  {keys:['שלום','היי','הי','אהלן','בוקר','ערב','מה נשמע','מה קורה'],
   a:'היי! אני קליקי, העוזר של הסטודיו. אני פה לענות על כל שאלה על בניית אתרים, מחירים וזמנים. מה מעניין אתכם?',
   chips:['כמה עולה אתר?','אילו מסלולים יש?','כמה זמן זה לוקח?']},
  {keys:['מחיר','עולה','עלות','כמה','תמחור','כסף','תקציב','שקל'],
   a:'המחירים שלנו שקופים לגמרי (כולל מע״מ):\n• דף נחיתה — ₪3,000\n• אתר תדמית — ₪7,700\n• חנות אונליין — ₪16,000\n\nרוצים מחיר מדויק לצרכים שלכם? נסו את מחשבון המחיר באתר — בלי להשאיר פרטים.',
   chips:['מה כלול באתר תדמית?','מה זה חבילת הליווי?','צ\'אט בוט לעסק שלי']},
  {keys:['מסלול','מסלולים','חבילות','אפשרויות','סוגי אתרים'],
   a:'יש לנו שלושה מסלולים:\n• דף נחיתה (₪3,000) — עמוד אחד ממוקד לקמפיינים.\n• אתר תדמית (₪7,700) — עד 6 עמודים, תוכן ו־SEO. הכי פופולרי.\n• חנות אונליין (₪16,000) — מכירות עם סליקה ומשלוחים.\n\nולכל מסלול אפשר להוסיף תוספות כמו שפה נוספת, בלוג או צ\'אט בוט AI.',
   chips:['כמה זמן זה לוקח?','מה זה הצ\'אט בוט?']},
  {keys:['נחיתה','קמפיין','לנדינג','landing'],
   a:'דף נחיתה — ₪3,000: עמוד אחד בעיצוב אישי, מותאם מובייל, עם טופס לידים, חיבור וואטסאפ ופיקסלים לפרסום ממומן. מושלם לקמפיינים והשקות.'},
  {keys:['תדמית','עסקי','אודות'],
   a:'אתר תדמית — ₪7,700: עד 6 עמודים בעיצוב ייחודי, כתיבת תוכן בסיסית, SEO טכני מלא, גלריה והמלצות, חיבור לאנליטיקס — והדרכה כדי שתוכלו לנהל הכל לבד.'},
  {keys:['חנות','מכירות','מוצרים','סליקה','איקומרס','ecommerce','קניות'],
   a:'חנות אונליין — ₪16,000: חנות מלאה עם עגלה וסליקה, עד 30 מוצרים ראשונים, חיבור משלוחים וחשבוניות, קופונים ומועדון לקוחות.'},
  {keys:['בוט','צאט','צ\'אט','ai','בינה','רובוט','נציג'],
   a:'צ\'אט בוט AI לעסק שלכם — בדיוק כמוני.\nנציג וירטואלי שעונה ללקוחות 24/7 על השירותים והמחירים שלכם.\n\n• מ־₪2,800 הקמה.\n• עונה מתוך בסיס ידע שאתם מאשרים מראש.',
   chips:['כמה עולה אתר?','דברו איתי בוואטסאפ']},
  {keys:['זמן','לוקח','מתי','מהר','תוך כמה','deadline','דדליין'],
   a:'לוח הזמנים תלוי בהיקף האתר ובקצב קבלת החומרים שלכם (לוגו, טקסטים, תמונות). קובעים אותו יחד בשיחת האפיון, והוא נכתב בהצעת המחיר.'},
  {keys:['תהליך','שלבים','איך זה עובד','עובדים'],
   a:'התהליך פשוט: שיחת אפיון (30 דק׳) ← הצעת מחיר וסגירה ← עיצוב עם סבבי תיקונים ← בנייה ובדיקות ← עלייה לאוויר והדרכה מלאה.'},
  {keys:['תחזוקה','ליווי','אחסון','חודשי','שוטף'],
   a:'חבילת ליווי ותחזוקה — ₪99/חודש: אחסון מהיר, אבטחה וגיבויים, עדכוני תוכן קטנים ותמיכה שוטפת בוואטסאפ. בלי התחייבות — אפשר להפסיק מתי שרוצים.'},
  {keys:['דומיין','כתובת','domain'],
   a:'אנחנו מלווים אתכם ברכישת דומיין על שמכם (כ־80–100 ₪ לשנה לרשם) ומגדירים הכל. חשוב לנו: הדומיין תמיד בבעלותכם, לא שלנו.'},
  {keys:['גוגל','קידום','seo','חיפוש'],
   a:'כל אתר נבנה עם SEO טכני מלא — מבנה נכון, מהירות, מובייל ומפת אתר — הבסיס להופיע בגוגל. קידום אורגני שוטף זה שירות נפרד שנשמח לדבר עליו.'},
  {keys:['עדכן','לעדכן','לבד','ניהול','עריכה'],
   a:'כן. כל אתר נמסר עם הדרכה מוקלטת וגישה מלאה למערכת הניהול — תוכלו לעדכן טקסטים, תמונות ומוצרים לבד. ואם אין זמן, חבילת הליווי כוללת עדכונים קטנים על חשבוננו.'},
  {keys:['תיקונים','מרוצה','עיצוב','שינויים','מקדמה','החזר'],
   a:'שלב העיצוב כולל סבבי תיקונים עד שאתם מרוצים — לא בונים לפני שאישרתם את הסקיצה. ואם אחרי האפיון תרגישו שזה לא מתאים, המקדמה חוזרת אליכם.'},
  {keys:['מי אתה','עמית','מי בונה','סטודיו','עליכם','מי אתם'],
   a:'מאחורי הסטודיו עומד עמית מורדוב — מפתח תוכנה עם מעל 3 שנות ניסיון, תואר שני במדעי המחשב, וכיום עובד בהייטק. כשעובדים איתנו מדברים ישירות עם מי שבונה, בלי מתווכים.'},
  {keys:['קשר','טלפון','וואטסאפ','whatsapp','מייל','לדבר','פגישה','להתקשר'],
   a:'בשמחה! הכי מהיר — וואטסאפ: לחצו על הכפתור הירוק למטה באתר, או כתבו למייל.',
   chips:['דברו איתי בוואטסאפ']},
  {keys:['תודה','מעולה','אחלה','סבבה','מגניב','תותח'],
   a:'בכיף! אם יש עוד שאלות אני כאן, ואם בא לכם לדבר עם עמית — הוואטסאפ פתוח.'},
];
const OFFTOPIC = 'אני עוזר ממוקד — עונה רק על שאלות שקשורות לסטודיו: מחירים, מסלולים, זמנים ותהליך העבודה. לכל שאלה אחרת, עמית ישמח לענות בוואטסאפ!';
const chatMsgs = document.getElementById('chat-msgs');
const chatChips = document.getElementById('chat-chips');
const chatInput = document.getElementById('chat-input');
const chatFab = document.getElementById('chat-fab');
const chatPanel = document.getElementById('chat-panel');

function norm(s){return s.toLowerCase().replace(/["'״׳?!.,:;()\-]/g,' ').replace(/\s+/g,' ').trim()}
function answer(q){
  const n = norm(q);
  if (n.includes('וואטסאפ') && (n.includes('דבר') || n.includes('שלח'))) {
    window.open(document.getElementById('wa-btn').href, '_blank', 'noopener');
    return {a:'פתחתי לכם את הוואטסאפ — מחכים לכם שם!'};
  }
  let best = null, bestScore = 0;
  for (const item of KB) {
    let score = 0;
    for (const k of item.keys) if (n.includes(norm(k))) score += norm(k).split(' ').length + k.length/10;
    if (score > bestScore) { bestScore = score; best = item; }
  }
  return best && bestScore > 0 ? best : {a:OFFTOPIC, chips:['כמה עולה אתר?','אילו מסלולים יש?','דברו איתי בוואטסאפ']};
}
function addMsg(text, who){
  const d = document.createElement('div');
  d.className = 'msg ' + who;
  d.textContent = text;
  chatMsgs.appendChild(d);
  chatMsgs.scrollTop = chatMsgs.scrollHeight;
  return d;
}
function setChips(chips){
  chatChips.innerHTML = '';
  (chips || []).forEach(c => {
    const b = document.createElement('button');
    b.textContent = c;
    b.addEventListener('click', () => send(c));
    chatChips.appendChild(b);
  });
}
let busy = false;
function send(text){
  const q = (text || chatInput.value).trim();
  if (!q || busy) return;
  chatInput.value = '';
  setChips([]);
  addMsg(q, 'user');
  busy = true;
  const t = addMsg('', 'bot');
  t.classList.add('typing');
  t.innerHTML = '<span></span><span></span><span></span>';
  setTimeout(() => {
    const res = answer(q);
    t.classList.remove('typing');
    t.textContent = res.a;
    setChips(res.chips);
    chatMsgs.scrollTop = chatMsgs.scrollHeight;
    busy = false;
  }, 650 + Math.random()*500);
}
document.getElementById('chat-send').addEventListener('click', () => send());
chatInput.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
let chatStarted = false;
chatFab.addEventListener('click', () => {
  const open = chatPanel.classList.toggle('open');
  chatFab.classList.toggle('open', open);
  chatFab.setAttribute('aria-expanded', open);
  if (open && !chatStarted) {
    chatStarted = true;
    setTimeout(() => {
      addMsg('היי! אני קליקי, העוזר של הסטודיו.\nשאלו אותי על מחירים, מסלולים וזמנים — או לחצו על אחת השאלות למטה.', 'bot');
      setChips(['כמה עולה אתר?','אילו מסלולים יש?','כמה זמן זה לוקח?','מה זה הצ\'אט בוט?']);
    }, 350);
  }
  if (open) chatInput.focus();
});

document.querySelectorAll('.portrait-inner img').forEach(img => {
  img.addEventListener('error', () => {
    const pic = img.closest('picture');
    if (pic) pic.remove(); else img.remove();
  });
});
