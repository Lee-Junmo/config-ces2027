/* Config · CES 2027 landing.
   Fill these two values when they exist. Nothing else needs to change. */
const CONFIG = {
  // Google Apps Script web-app URL that appends a row to the sheet and emails the team.
  // Empty = submissions are NOT sent anywhere (preview only).
  FORM_ENDPOINT: '',
  // Config's YouTube channel URL for "More on YouTube". Empty = link hidden.
  YOUTUBE_CHANNEL: 'https://www.youtube.com/@config_intelligence_inc',
};

/* ---------- YouTube facade: thumbnail + play button, iframe only after a tap ---------- */
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.15 4.7 19.15 12 7.15 19.3Z" fill="#F6F8FB"/></svg>';

function setupPlayer(el) {
  const id = (el.dataset.yt || '').trim();
  const title = el.dataset.title || 'video';
  if (!id) return; // keep the placeholder until a video ID is set
  el.querySelector('.placeholder')?.remove();
  const img = document.createElement('img');
  const base = `https://i.ytimg.com/vi/${encodeURIComponent(id)}/`;
  img.src = base + 'maxresdefault.jpg';   // 1280×720; falls back when a video has none
  img.addEventListener('error', () => { img.src = base + 'hqdefault.jpg'; }, { once: true });
  img.addEventListener('load', () => { if (img.naturalWidth < 200) img.src = base + 'hqdefault.jpg'; }, { once: true });
  img.alt = '';
  img.loading = 'lazy';
  el.prepend(img);
  const btn = el.querySelector('.play');
  btn.setAttribute('aria-label', `Play video: ${title}`);
  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0`;
    iframe.title = title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    el.replaceChildren(iframe);
  }, { once: true });
}

document.querySelectorAll('.player').forEach((el) => {
  if (!el.querySelector('.play')) {
    const b = document.createElement('button');
    b.className = 'play'; b.type = 'button'; b.innerHTML = PLAY_SVG;
    b.setAttribute('aria-label', 'Play video');
    el.append(b);
  }
  setupPlayer(el);
});

document.querySelectorAll('[data-youtube-channel]').forEach((a) => {
  if (CONFIG.YOUTUBE_CHANNEL) { a.href = CONFIG.YOUTUBE_CHANNEL; a.target = '_blank'; a.rel = 'noopener'; }
  else a.hidden = true;
});

/* ---------- form (B3) ---------- */
const form = document.querySelector('#task-form');
if (form) {
  const err = form.querySelector('.form-error');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.textContent = '';
    const data = new FormData(form);
    const missing = ['job', 'name', 'email'].filter((k) => !String(data.get(k) || '').trim());
    if (missing.length) {
      err.textContent = 'Please fill in the job, your name and your email.';
      form.querySelector(`[name="${missing[0]}"]`).focus();
      return;
    }
    const email = String(data.get('email')).trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      err.textContent = 'Please check your email address.';
      form.querySelector('[name="email"]').focus();
      return;
    }
    data.append('submitted_at', new Date().toISOString());
    data.append('page', location.href);
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      if (CONFIG.FORM_ENDPOINT) {
        await fetch(CONFIG.FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
      } else {
        console.warn('[preview] FORM_ENDPOINT is empty: this submission was not sent anywhere.');
      }
      location.href = 'thanks.html';
    } catch (x) {
      btn.disabled = false;
      err.textContent = 'Something went wrong. Please try again, or find us at the booth.';
    }
  });
}
