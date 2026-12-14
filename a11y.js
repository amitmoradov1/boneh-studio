/* כפתור ותפריט נגישות — נטען בכל עמודי האתר.
   ההעדפות נשמרות רק בדפדפן של הגולש (localStorage) ואינן נשלחות לשום מקום.
   במסך צר הכפתור הצף מוסתר, והפתיחה נמצאת בתפריט או בכותרת. */
(function () {
  const KEY = 'a11y-prefs';
  const OPTIONS = [
    { id: 'text',     label: 'הגדלת טקסט' },
    { id: 'contrast', label: 'ניגודיות גבוהה' },
    { id: 'links',    label: 'הדגשת קישורים' },
    { id: 'font',     label: 'גופן קריא' },
    { id: 'motion',   label: 'עצירת אנימציות' }
  ];

  // קריאה ושמירה של ההעדפות; אם האחסון חסום האתר ממשיך לעבוד בלי שמירה
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  let prefs = load();

  const css = `
    html.a11y-text{font-size:125%}
    html.a11y-contrast{--bg:#000;--bg2:#000;--card:#000;--card-hover:#111;--text:#fff;--muted:#fff;--line:#fff;--accent:#ffe600;--accent-dark:#ffe600;--accent2:#7fd4ff;--accent3:#ffe600}
    html.a11y-contrast body,html.a11y-contrast header,html.a11y-contrast section{background:#000 !important}
    html.a11y-contrast p,html.a11y-contrast li,html.a11y-contrast span,html.a11y-contrast div{color:#fff}
    html.a11y-contrast .btn,html.a11y-contrast .btn span,html.a11y-contrast .flag,html.a11y-contrast .brick,html.a11y-contrast .initials{color:#000 !important}
    html.a11y-contrast .btn.ghost{color:#fff !important;border-color:#fff}
    html.a11y-contrast h1 .grad,html.a11y-contrast .quote .total{background:none;color:#ffe600;-webkit-text-fill-color:#ffe600}
    html.a11y-contrast #grid-canvas{display:none}
    html.a11y-links a:not(.btn):not(.logo){text-decoration:underline !important;text-underline-offset:3px;font-weight:700}
    html.a11y-font body,html.a11y-font button,html.a11y-font input{font-family:Arial,Helvetica,sans-serif !important;letter-spacing:.02em}
    html.a11y-motion *,html.a11y-motion *::before,html.a11y-motion *::after{animation:none !important;transition:none !important;scroll-behavior:auto !important}
    html.a11y-motion .reveal,html.a11y-motion .blk{opacity:1 !important;transform:none !important}
    html.a11y-motion #grid-canvas{display:none}
    #a11y-btn{position:fixed;bottom:22px;right:22px;z-index:210;width:52px;height:52px;border-radius:50%;border:2px solid #fff;
      background:#1d4ed8;color:#fff;cursor:pointer;display:grid;place-items:center;box-shadow:0 8px 24px rgba(0,0,0,.5)}
    #a11y-btn svg{width:28px;height:28px;fill:currentColor}
    #a11y-btn:focus-visible,#a11y-panel button:focus-visible,#a11y-panel a:focus-visible{outline:3px solid #ffe600 !important;outline-offset:2px}
    #a11y-panel{position:fixed;bottom:86px;right:22px;z-index:210;width:min(270px,calc(100vw - 44px));background:#0f172a;color:#fff;
      border:1px solid #64748b;border-radius:16px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.6);
      font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;direction:rtl;text-align:right}
    #a11y-panel[hidden]{display:none}
    #a11y-panel h2{font-size:17px;margin:0 0 12px;color:#fff;font-weight:700;letter-spacing:0}
    #a11y-panel button{display:flex;justify-content:space-between;align-items:center;width:100%;margin:0 0 8px;padding:10px 12px;
      background:#1e293b;color:#fff;border:1px solid #64748b;border-radius:10px;cursor:pointer;font:inherit;text-align:right}
    #a11y-panel button[aria-pressed="true"]{background:#1d4ed8;border-color:#fff;font-weight:700}
    #a11y-panel button[aria-pressed="true"]::after{content:'✓'}
    #a11y-panel .a11y-reset{justify-content:center;background:transparent}
    #a11y-panel a{display:block;text-align:center;color:#7fd4ff;margin-top:6px;text-decoration:underline}
    #a11y-nav{display:none;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:6px 12px;
      border-radius:999px;border:1px solid var(--line,#64748b);background:transparent;color:inherit;
      font:inherit;font-weight:700;font-size:.88rem;cursor:pointer;flex:none}
    #a11y-nav svg{width:20px;height:20px;fill:currentColor}
    @media (max-width:700px){
      #a11y-btn{display:none !important}
      #a11y-nav{display:inline-flex;width:40px;height:40px;padding:0;border-radius:50%}
      #a11y-nav span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
      #a11y-panel{top:76px;bottom:auto;right:12px;left:12px;width:auto;max-height:min(70vh,520px);overflow:auto}
    }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // החלת ההעדפות על העמוד ועדכון מצב הכפתורים
  function apply() {
    OPTIONS.forEach(o => {
      document.documentElement.classList.toggle('a11y-' + o.id, !!prefs[o.id]);
      const b = document.getElementById('a11y-opt-' + o.id);
      if (b) b.setAttribute('aria-pressed', prefs[o.id] ? 'true' : 'false');
    });
  }
  apply();   // מוחל מיד, לפני בניית התפריט, כדי למנוע הבהוב בטעינה

  function build() {
    const btn = document.createElement('button');
    btn.id = 'a11y-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'תפריט נגישות');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'a11y-panel');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2"/><path d="M20 8.2c-2.6.7-5.3 1-8 1s-5.400-.3-8-1l-.5 2c1.900.5 3.800.8 5.700 1v3.300l-2.400 6.200 1.900.7 2.600-6.700h1.400l2.600 6.700 1.900-.7-2.400-6.200v-3.300c1.900-.2 3.800-.5 5.700-1z"/></svg>';

    const panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'הגדרות נגישות');
    panel.innerHTML = '<h2>נגישות</h2>' +
      OPTIONS.map(o => `<button type="button" id="a11y-opt-${o.id}" data-opt="${o.id}" aria-pressed="false">${o.label}</button>`).join('') +
      '<button type="button" class="a11y-reset" id="a11y-reset">איפוס הגדרות</button>' +
      '<a href="accessibility.html">הצהרת נגישות</a>';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.id = 'a11y-nav';
    trigger.setAttribute('aria-label', 'תפריט נגישות');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'a11y-panel');
    trigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.2" r="2.2"/><path d="M20 8.2c-2.6.7-5.3 1-8 1s-5.4-.3-8-1l-.5 2c1.9.5 3.8.8 5.7 1v3.3l-2.4 6.2 1.9.7 2.6-6.7h1.4l2.6 6.7 1.9-.7-2.4-6.2V11.2c1.9-.2 3.8-.5 5.7-1z"/></svg><span>נגישות</span>';

    function setOpen(open) {
      panel.hidden = !open;
      const state = open ? 'true' : 'false';
      btn.setAttribute('aria-expanded', state);
      trigger.setAttribute('aria-expanded', state);
    }
    btn.addEventListener('click', () => setOpen(panel.hidden));
    trigger.addEventListener('click', () => setOpen(panel.hidden));
    const links = document.getElementById('nav-links');
    if (links) links.appendChild(trigger);
    else {
      const end = document.querySelector('.nav-end') || document.querySelector('nav');
      const back = end && end.querySelector('.back');
      if (back) end.insertBefore(trigger, back);
      else if (end) end.appendChild(trigger);
    }
    panel.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'a11y-reset') prefs = {};
      else prefs[b.dataset.opt] = !prefs[b.dataset.opt];
      save(prefs);
      apply();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        (matchMedia('(max-width:700px)').matches ? trigger : btn).focus();
      }
    });

    document.body.appendChild(btn);
    document.body.appendChild(panel);
    apply();
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
