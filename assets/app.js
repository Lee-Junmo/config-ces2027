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

/* ---------- select (B3 Industry): select-only combobox, focus stays on the box so its focus ring shows ---------- */
document.querySelectorAll('[data-select]').forEach((wrap) => {
  const input = wrap.querySelector('input[type="hidden"]');
  const box = wrap.querySelector('[role="combobox"]');
  const list = wrap.querySelector('[role="listbox"]');
  const opts = [...list.querySelectorAll('[role="option"]')];
  const valueEl = box.querySelector('.select-value');
  const placeholder = valueEl.textContent;
  const label = document.getElementById(box.getAttribute('aria-labelledby'));
  let active = -1;
  let typed = ''; let typedAt = 0;

  const isOpen = () => !list.hidden;
  const render = () => {
    const i = opts.findIndex((o) => o.dataset.value === input.value);
    opts.forEach((o, k) => o.setAttribute('aria-selected', String(k === i)));
    valueEl.textContent = i >= 0 ? opts[i].dataset.value : placeholder;
    box.toggleAttribute('data-empty', i < 0);
  };
  const setActive = (i) => {
    active = Math.max(0, Math.min(opts.length - 1, i));
    opts.forEach((o, k) => o.classList.toggle('is-active', k === active));
    box.setAttribute('aria-activedescendant', opts[active].id);
    opts[active].scrollIntoView({ block: 'nearest' });
  };
  const open = (start) => {
    if (isOpen()) return;
    list.hidden = false;
    box.setAttribute('aria-expanded', 'true');
    const cur = opts.findIndex((o) => o.dataset.value === input.value);
    setActive(start === 'last' ? opts.length - 1 : start === 'first' ? 0 : cur >= 0 ? cur : 0);
  };
  const close = () => {
    if (!isOpen()) return;
    list.hidden = true;
    box.setAttribute('aria-expanded', 'false');
    box.removeAttribute('aria-activedescendant');
    opts.forEach((o) => o.classList.remove('is-active'));
  };
  const choose = (i) => {
    input.value = opts[i].dataset.value;
    render();
    close();
    box.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const typeahead = (ch) => {
    const now = Date.now();
    typed = (now - typedAt > 600 ? '' : typed) + ch.toLowerCase();
    typedAt = now;
    const from = isOpen() ? active : -1;
    const order = [...opts.slice(from + 1), ...opts.slice(0, from + 1)];
    const hit = order.find((o) => o.dataset.value.toLowerCase().startsWith(typed)) || (typed.length > 1 ? null : order.find((o) => o.dataset.value.toLowerCase().startsWith(ch.toLowerCase())));
    if (hit) { open(); setActive(opts.indexOf(hit)); }
  };

  box.addEventListener('click', () => (isOpen() ? close() : open()));
  label?.addEventListener('click', () => box.focus());
  box.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'ArrowUp' && isOpen()) { e.preventDefault(); choose(active); return; }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); isOpen() ? setActive(active + 1) : open(); break;
      case 'ArrowUp': e.preventDefault(); isOpen() ? setActive(active - 1) : open(); break;
      case 'Home': e.preventDefault(); isOpen() ? setActive(0) : open('first'); break;
      case 'End': e.preventDefault(); isOpen() ? setActive(opts.length - 1) : open('last'); break;
      case 'PageDown': if (isOpen()) { e.preventDefault(); setActive(active + 5); } break;
      case 'PageUp': if (isOpen()) { e.preventDefault(); setActive(active - 5); } break;
      case 'Enter': case ' ':
        e.preventDefault();
        if (isOpen()) choose(active); else open();
        break;
      case 'Escape': if (isOpen()) { e.preventDefault(); close(); } break;
      case 'Tab': close(); break;
      default:
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); typeahead(e.key); }
    }
  });
  list.addEventListener('mousedown', (e) => e.preventDefault());   // keep focus on the box while picking
  list.addEventListener('pointermove', (e) => { const o = e.target.closest('[role="option"]'); if (o && opts.indexOf(o) !== active) setActive(opts.indexOf(o)); });
  list.addEventListener('click', (e) => { const o = e.target.closest('[role="option"]'); if (o) choose(opts.indexOf(o)); });
  box.addEventListener('blur', close);
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !wrap.contains(e.target)) close(); });
  input.addEventListener('sync', render);
  render();
});

/* ---------- form (B3) ---------- */
const form = document.querySelector('#task-form');
if (form) {
  const DRAFT = 'config-ces2027-task-draft';
  const SENT = 'config-ces2027-task-sent';   // last sent copy: B4 shows the email, “Fix it” brings it back
  const fields = [...form.querySelectorAll('input, textarea')];
  const summary = form.querySelector('.form-error');
  const submit = form.querySelector('button[type="submit"]');
  const JOB_MIN = 30; // characters, so a quick "test" or "pick and place" can't slip through
  const count = (v) => [...v.replace(/\s+/g, ' ')].length;
  const RULES = {
    industry: (v) => (v ? '' : 'Choose your industry.'),
    job: (v) => (!v ? 'Tell us the job you want to automate.' : count(v) < JOB_MIN ? `Add a bit more detail: at least ${JOB_MIN} characters (${count(v)} so far).` : ''),
    contact: (v) => (v ? '' : 'Enter your name and company.'),
    email: (v) => (!v ? 'Enter your email so we can reply.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Check your email address, e.g. name@company.com.'),
  };

  const ui = (f) => (f.type === 'hidden' ? document.getElementById(`${f.id}-btn`) || f : f);   // what people see and focus
  const setError = (field, msg) => {
    const out = document.getElementById(`${field.name}-error`);
    if (!out) return;
    const help = document.getElementById(`${field.name}-help`);   // the error takes the helper's place, so the layout doesn't jump
    out.textContent = msg;
    out.hidden = !msg;
    if (help) help.hidden = !!msg;
    const el = ui(field);
    if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', out.id); }
    else { el.removeAttribute('aria-invalid'); if (help) el.setAttribute('aria-describedby', help.id); else el.removeAttribute('aria-describedby'); }
  };
  const check = (field) => { const rule = RULES[field.name]; const msg = rule ? rule(field.value.trim()) : ''; setError(field, msg); return !msg; };

  // keep what people typed if they leave the page by accident (tab only, cleared after sending)
  const editing = new URLSearchParams(location.search).has('edit');
  try {
    const saved = JSON.parse(sessionStorage.getItem(editing ? SENT : DRAFT) || sessionStorage.getItem(DRAFT) || '{}');
    fields.forEach((f) => { if (saved[f.name]) { f.value = saved[f.name]; f.dispatchEvent(new Event('sync')); } });
  } catch {}

  // The job: live count up to the minimum (the helper keeps its place, so nothing moves)
  const job = form.querySelector('#job');
  const jobCount = form.querySelector('#job-help .help-count');
  const showCount = () => { if (!jobCount) return; const n = count(job.value.trim()); jobCount.textContent = `${n}/${JOB_MIN}`; jobCount.hidden = n >= JOB_MIN; };
  job?.addEventListener('input', showCount);
  showCount();

  if (editing) { const em = form.querySelector('#email'); em.focus(); em.select(); }
  const saveDraft = () => { try { sessionStorage.setItem(DRAFT, JSON.stringify(Object.fromEntries(fields.map((f) => [f.name, f.value])))); } catch {} };

  fields.forEach((f) => {
    f.addEventListener('input', () => { saveDraft(); if (ui(f).getAttribute('aria-invalid') === 'true') check(f); });
    f.addEventListener('blur', () => { if (f.value.trim() && RULES[f.name]) check(f); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    summary.textContent = '';
    const bad = fields.filter((f) => !check(f));
    if (bad.length) { const first = ui(bad[0]); first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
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
      try { sessionStorage.setItem(SENT, JSON.stringify(Object.fromEntries(fields.map((f) => [f.name, f.value])))); sessionStorage.removeItem(DRAFT); } catch {}
      location.href = 'thanks.html';
    } catch (x) {
      submit.disabled = false; submit.textContent = label;
      summary.textContent = 'We couldn’t send this. Check your connection and try again, or find us at the booth.';
    }
  });
}

/* ---------- thanks (B4): show where we'll reply, so a mistyped email can be fixed ---------- */
const sentTo = document.querySelector('.sent-to');
if (sentTo) {
  let email = '';
  try { email = (JSON.parse(sessionStorage.getItem('config-ces2027-task-sent') || '{}').email || '').trim(); } catch {}
  if (email) {
    sentTo.querySelector('.sent-email').textContent = email;
    sentTo.hidden = false;
    document.querySelector('.sent-default').hidden = true;
    document.querySelector('.fix-email').hidden = false;
  }
}
