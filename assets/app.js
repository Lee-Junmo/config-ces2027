/* Config · CES 2027 landing.
   Fill FORM_ENDPOINT when the destination exists. Nothing else needs to change. */
const CONFIG = {
  // Google Apps Script web-app URL that emails the team (and keeps a sheet copy).
  // Empty = submissions are NOT sent anywhere (preview only).
  FORM_ENDPOINT: '',
  // Config's YouTube channel for "More on YouTube". Empty = link hidden.
  YOUTUBE_CHANNEL: 'https://www.youtube.com/@config_intelligence_inc',
};

/* ---------- YouTube facade: the whole thumbnail plays; iframe loads only after a tap ---------- */
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.15 4.7 19.15 12 7.15 19.3Z" fill="#F6F8FB"/></svg>';

document.querySelectorAll('.player').forEach((el) => {
  const id = (el.dataset.yt || '').trim();
  const title = el.dataset.title || 'video';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'play';
  btn.innerHTML = `<span class="play-icon">${PLAY_SVG}</span>`;
  btn.setAttribute('aria-label', `Play video: ${title}`);
  el.append(btn);
  if (!id) return; // placeholder stays until a video ID is set
  el.querySelector('.placeholder')?.remove();
  const base = `https://i.ytimg.com/vi/${encodeURIComponent(id)}/`;
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  img.src = base + 'maxresdefault.jpg';   // 1280×720; falls back when a video has none
  img.addEventListener('error', () => { img.src = base + 'hqdefault.jpg'; }, { once: true });
  img.addEventListener('load', () => { if (img.naturalWidth < 200) img.src = base + 'hqdefault.jpg'; }, { once: true });
  el.prepend(img);
  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    el.replaceChildren(iframe);
    iframe.focus();
  }, { once: true });
});

document.querySelectorAll('[data-youtube-channel]').forEach((a) => {
  if (CONFIG.YOUTUBE_CHANNEL) {
    a.href = CONFIG.YOUTUBE_CHANNEL; a.target = '_blank'; a.rel = 'noopener';
    a.insertAdjacentHTML('beforeend', '<span class="sr-only"> (opens in a new tab)</span>');
  } else a.hidden = true;
});

/* ---------- form (B3) ---------- */
const form = document.querySelector('#task-form');
if (form) {
  const DRAFT = 'config-ces2027-task-draft';
  const fields = [...form.querySelectorAll('input, textarea')];
  const summary = form.querySelector('.form-error');
  const submit = form.querySelector('button[type="submit"]');
  const RULES = {
    job: (v) => (v ? '' : 'Tell us the job you want to automate.'),
    name: (v) => (v ? '' : 'Enter your name.'),
    email: (v) => (!v ? 'Enter your email so we can reply.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Check your email address, e.g. name@company.com.'),
  };

  const setError = (field, msg) => {
    const out = document.getElementById(`${field.name}-error`);
    if (!out) return;
    out.textContent = msg;
    out.hidden = !msg;
    if (msg) { field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', out.id); }
    else { field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); }
  };
  const check = (field) => { const rule = RULES[field.name]; const msg = rule ? rule(field.value.trim()) : ''; setError(field, msg); return !msg; };

  // keep what people typed if they leave the page by accident (tab only, cleared after sending)
  try { const saved = JSON.parse(sessionStorage.getItem(DRAFT) || '{}'); fields.forEach((f) => { if (saved[f.name]) f.value = saved[f.name]; }); } catch {}
  const saveDraft = () => { try { sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(fields.map((f) => [f.name, f.value])))); } catch {} };

  fields.forEach((f) => {
    f.addEventListener('input', () => { saveDraft(); if (f.getAttribute('aria-invalid') === 'true') check(f); });
    f.addEventListener('blur', () => { if (f.value.trim() && RULES[f.name]) check(f); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    summary.textContent = '';
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { bad[0].focus(); bad[0].scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const data = new FormData(form);
    data.append('submitted_at', new Date().toISOString());
    data.append('page', location.href);
    const label = submit.textContent;
    submit.disabled = true; submit.textContent = 'Sending…';
    try {
      if (CONFIG.FORM_ENDPOINT) {
        await fetch(CONFIG.FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
      } else {
        console.warn('[preview] FORM_ENDPOINT is empty: this submission was not sent anywhere.');
      }
      try { sessionStorage.removeItem(DRAFT); } catch {}
      location.href = 'thanks.html';
    } catch (x) {
      submit.disabled = false; submit.textContent = label;
      summary.textContent = 'We couldn’t send this. Check your connection and try again, or find us at the booth.';
    }
  });
}
